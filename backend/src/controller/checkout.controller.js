import dotenv from "dotenv";
import Stripe from "stripe";
import Drink from "../model/drink.model.js";
import Order from "../model/order.model.js";
import Topping from "../model/topping.model.js";
import Location from "../model/location.model.js";
import { sendOrderEmail } from "../config/nodemail.js";
dotenv.config();

const stripePrivateKey = process.env.STRIPE_PRIVATE_KEY?.trim();
if (!stripePrivateKey) {
  throw new Error("STRIPE_PRIVATE_KEY must be configured.");
}
if (
  process.env.NODE_ENV === "production" &&
  stripePrivateKey.startsWith("sk_test_")
) {
  throw new Error(
    "A live Stripe private key (sk_live_) is required in production.",
  );
}

const stripeClient = new Stripe(stripePrivateKey);

export const postCheckout = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      pickupDate,
      pickupTime,
      location,
      comment = "",
    } =
      req.body ?? {};
    const cart = req.session?.cart;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof email !== "string" ||
      !isValidEmail(email.trim()) ||
      typeof pickupDate !== "string" ||
      !isValidPickupDateValue(pickupDate) ||
      typeof pickupTime !== "string" ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(pickupTime) ||
      typeof location !== "string" ||
      !location.trim() ||
      typeof comment !== "string" ||
      !Array.isArray(cart) ||
      cart.length === 0
    ) {
      return res.status(400).json({
        error:
          "Provide valid customer and pickup details and a non-empty cart.",
      });
    }

    const pickupLocation = await Location.findOne({ name: location.trim() });
    if (
      !pickupLocation ||
      !isValidPickupDate(pickupDate, pickupLocation.timezone) ||
      !isAvailablePickupSlot(pickupDate, pickupTime, pickupLocation)
    ) {
      return res.status(400).json({
        error: "The selected pickup location, date, or time is unavailable.",
      });
    }

    const totalDrinks = cart.reduce(
      (total, drink) => total + Number(drink.quantity),
      0,
    );
    if (
      cart.some(
        (drink) =>
          !Number.isInteger(Number(drink.quantity)) ||
          Number(drink.quantity) < 1,
      ) ||
      totalDrinks > 5
    ) {
      return res
        .status(400)
        .json({ error: "Order must contain between 1 and 5 drinks." });
    }

    const drinkIds = cart.map((drink) => drink.drinkId);
    const storedDrinks = await Drink.find({ _id: { $in: drinkIds } });
    const drinksById = new Map(
      storedDrinks.map((drink) => [drink._id.toString(), drink]),
    );
    if (
      cart.some((item) => {
        const drink = drinksById.get(String(item.drinkId));
        return !drink || !drink.isAvailable;
      })
    ) {
      return res.status(400).json({
        error: "One or more drinks in your cart are no longer available.",
      });
    }

    const orderDrinks = cart.map((drink) => {
      const storedDrink = drinksById.get(String(drink.drinkId));
      const toppingIds = drink.toppingIds ?? [];
      return {
        drinkId: storedDrink._id,
        name: storedDrink.name,
        price: storedDrink.price,
        quantity: Number(drink.quantity),
        sugar: drink.sugar,
        ice: drink.ice,
        toppingIds,
      };
    });
    const selectedToppingIds = [
      ...new Set(orderDrinks.flatMap((drink) => drink.toppingIds)),
    ];
    const selectedToppings = await Topping.find({
      _id: { $in: selectedToppingIds },
      isAvailable: true,
    });
    if (selectedToppings.length !== selectedToppingIds.length) {
      return res.status(400).json({
        error: "One or more toppings in your cart are no longer available.",
      });
    }
    const toppingsById = new Map(
      selectedToppings.map((topping) => [topping._id.toString(), topping.name]),
    );
    const orderDrinksWithToppings = orderDrinks.map((drink) => ({
      ...drink,
      toppings: drink.toppingIds.map((toppingId) =>
        toppingsById.get(toppingId.toString()),
      ),
    }));

    const subtotalCents = orderDrinks.reduce(
      (total, drink) =>
        total + Math.round(drink.price * 100) * drink.quantity,
      0,
    );
    const processingFeeCents = calculateProcessingFeeCents(subtotalCents);
    const totalCents = subtotalCents + processingFeeCents;

    const order = await new Order({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      location: location.trim(),
      locationAddress: pickupLocation.address,
      subtotal: subtotalCents / 100,
      processingFee: processingFeeCents / 100,
      totalPrice: totalCents / 100,
      pickupDate,
      pickupTime,
      drinks: orderDrinksWithToppings,
      comment: comment.trim(),
    }).save();

    const line_items = orderDrinksWithToppings.map((drink) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: drink.name,
        },
        unit_amount: Math.round(drink.price * 100),
      },
      quantity: drink.quantity,
    }));
    line_items.push({
      price_data: {
        currency: "usd",
        product_data: {
          name: "Card processing fee",
        },
        unit_amount: processingFeeCents,
      },
      quantity: 1,
    });

    let session;
    try {
      session = await stripeClient.checkout.sessions.create({
        mode: "payment",
        line_items,
        customer_email: email.trim(),
        success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.CLIENT_URL}/order`,
        metadata: {
          orderId: order._id.toString(),
        },
      });
    } catch (error) {
      await Order.findByIdAndDelete(order._id);
      throw error;
    }

    if (!session.url) {
      await Order.findByIdAndDelete(order._id);
      throw new Error("Stripe did not return a checkout URL.");
    }

    req.session.checkout = {
      stripeSessionId: session.id,
      orderId: order._id.toString(),
    };

    await new Promise((resolve, reject) => {
      req.session.save((error) => (error ? reject(error) : resolve()));
    });

    res.status(201).json({ url: session.url });
  } catch (error) {
    console.error("Checkout session creation failed:", error);
    const isInvalidOrder =
      error.name === "ValidationError" || error.name === "CastError";
    res.status(isInvalidOrder ? 400 : 500).json({ error: error.message });
  }
};

export const getOrderDetails = async (req, res) => {
  const { session_id } = req.query;

  try {
    if (!session_id || typeof session_id !== "string") {
      return res.status(400).json({ error: "Missing checkout session ID." });
    }

    const checkout = req.session?.checkout;
    if (
      !checkout?.stripeSessionId ||
      !checkout.orderId ||
      session_id !== checkout.stripeSessionId
    ) {
      return res
        .status(403)
        .json({ error: "Checkout session not associated with this browser." });
    }

    const stripeSession =
      await stripeClient.checkout.sessions.retrieve(session_id);

    if (stripeSession.payment_status !== "paid") {
      return res.status(400).json({ error: "Payment not completed." });
    }

    if (stripeSession.metadata?.orderId !== checkout.orderId) {
      return res.status(403).json({ error: "Checkout order mismatch." });
    }

    const order = await Order.findByIdAndUpdate(
      checkout.orderId,
      { status: "paid" },
      { new: true },
    );
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (!["pending", "sent"].includes(order.confirmationEmailStatus)) {
      const emailOrder = await Order.findOneAndUpdate(
        {
          _id: checkout.orderId,
          confirmationEmailStatus: { $nin: ["pending", "sent"] },
        },
        {
          $set: {
            status: "paid",
            confirmationEmailStatus: "pending",
          },
        },
        { new: true, runValidators: true },
      );

      if (emailOrder) {
        try {
          await sendOrderEmail(emailOrder);
          await Order.findByIdAndUpdate(
            checkout.orderId,
            {
              $set: {
                confirmationEmailStatus: "sent",
                confirmationEmailSentAt: new Date(),
              },
            },
            { runValidators: true },
          );
        } catch (error) {
          await Order.findByIdAndUpdate(
            checkout.orderId,
            { $set: { confirmationEmailStatus: "failed" } },
            { runValidators: true },
          );
          console.error(
            `Unable to send confirmation email for order ${checkout.orderId}:`,
            error,
          );
        }
      }
    }

    if (req.session?.cart?.length) {
      req.session.cart = [];
      await new Promise((resolve, reject) => {
        req.session.save((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    res.json({
      order: {
        _id: order._id.toString(),
        createdAt: order.createdAt,
        name: order.name,
        email: order.email,
        phone: order.phone,
        pickupDate: order.pickupDate,
        pickupTime: order.pickupTime,
        location: order.location,
        locationAddress: order.locationAddress,
        comment: order.comment ?? "",
        subtotal: order.subtotal ?? order.totalPrice,
        processingFee: order.processingFee ?? 0,
        totalPrice: order.totalPrice,
        drinks: order.drinks.map((drink) => ({
          drinkId: drink.drinkId.toString(),
          name: drink.name,
          price: drink.price,
          quantity: drink.quantity,
          sugar: drink.sugar,
          ice: drink.ice,
          toppings: drink.toppings,
        })),
      },
    });
  } catch (error) {
    console.error("Unable to verify checkout session:", error);
    res.status(500).json({ error: "Unable to verify checkout session." });
  }
};

export const handleStripeWebhook = async (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers["stripe-signature"];

  if (!webhookSecret) {
    console.error("Stripe webhook secret is not configured.");
    return res.status(500).json({ error: "Webhook is not configured." });
  }
  if (!Buffer.isBuffer(req.body) || typeof signature !== "string") {
    return res.status(400).json({ error: "Invalid webhook request." });
  }

  let event;
  try {
    event = stripeClient.webhooks.constructEvent(
      req.body,
      signature,
      webhookSecret,
    );
  } catch {
    return res.status(400).json({ error: "Invalid webhook signature." });
  }

  if (
    ![
      "checkout.session.completed",
      "checkout.session.async_payment_succeeded",
    ].includes(event.type)
  ) {
    return res.json({ received: true });
  }

  const checkoutSession = event.data.object;
  if (checkoutSession.payment_status !== "paid") {
    return res.json({ received: true });
  }

  const orderId = checkoutSession.metadata?.orderId;
  if (!orderId) {
    console.error("Paid Stripe Checkout Session is missing its order ID.");
    return res.status(400).json({ error: "Checkout session has no order ID." });
  }

  try {
    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        confirmationEmailStatus: { $nin: ["pending", "sent"] },
      },
      {
        $set: {
          status: "paid",
          confirmationEmailStatus: "pending",
        },
      },
      { new: true, runValidators: true },
    );

    if (!order) {
      const existingOrder = await Order.findById(orderId);
      if (existingOrder?.confirmationEmailStatus === "sent") {
        return res.json({ received: true });
      }
      if (existingOrder?.confirmationEmailStatus === "pending") {
        return res.json({ received: true });
      }
      if (!existingOrder) {
        console.error(
          `Paid Stripe Checkout Session references missing order ${orderId}.`,
        );
        return res.status(500).json({
          error: "Order could not be updated.",
        });
      }
      return res.status(500).json({ error: "Order could not be updated." });
    }

    try {
      await sendOrderEmail(order);
      await Order.findByIdAndUpdate(
        orderId,
        {
          $set: {
            confirmationEmailStatus: "sent",
            confirmationEmailSentAt: new Date(),
          },
        },
        { runValidators: true },
      );
    } catch (error) {
      await Order.findByIdAndUpdate(
        orderId,
        { $set: { confirmationEmailStatus: "failed" } },
        { runValidators: true },
      );
      console.error(
        `Unable to send confirmation email for order ${orderId}:`,
        error,
      );
      return res.status(500).json({ error: "Unable to send order email." });
    }

    return res.json({ received: true });
  } catch (error) {
    console.error("Unable to apply Stripe payment webhook:", error);
    return res.status(500).json({ error: "Unable to update order payment." });
  }
};

const calculateProcessingFeeCents = (subtotalCents) =>
  Math.ceil((subtotalCents + 30) / (1 - 0.029)) - subtotalCents;

const isValidEmail = (email) =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const getDateTimeParts = (timeZone, date = new Date()) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, value]),
  );

const isValidPickupDateValue = (dateValue) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return false;
  }

  const date = new Date(`${dateValue}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateValue
  );
};

const isValidPickupDate = (dateValue, timeZone) => {
  const { year, month, day } = getDateTimeParts(timeZone);
  const todayValue = `${year}-${month}-${day}`;
  const latestPickupDate = new Date(`${todayValue}T00:00:00.000Z`);
  latestPickupDate.setUTCDate(latestPickupDate.getUTCDate() + 14);
  const latestPickupDateValue = latestPickupDate.toISOString().slice(0, 10);
  return dateValue >= todayValue && dateValue <= latestPickupDateValue;
};

const isAvailablePickupSlot = (dateValue, timeValue, location) => {
  const { hours, timezone } = location;
  if (!Array.isArray(hours)) {
    return false;
  }

  const [year, month, day] = dateValue.split("-").map(Number);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const daySchedule = hours.find((entry) => entry.dayOfWeek === dayOfWeek);
  if (!daySchedule || daySchedule.isClosed) {
    return false;
  }

  const [hour, minute] = timeValue.split(":").map(Number);
  const requestedMinutes = hour * 60 + minute;
  const nowParts = getDateTimeParts(timezone);
  const todayValue = `${nowParts.year}-${nowParts.month}-${nowParts.day}`;
  if (
    dateValue === todayValue &&
    requestedMinutes <= Number(nowParts.hour) * 60 + Number(nowParts.minute)
  ) {
    return false;
  }

  return daySchedule.intervals.some(({ open, close }) => {
    const [openHour, openMinute] = open.split(":").map(Number);
    const [closeHour, closeMinute] = close.split(":").map(Number);
    const start = openHour * 60 + openMinute;
    const end = close === "24:00" ? 24 * 60 : closeHour * 60 + closeMinute;

    return (
      requestedMinutes >= start &&
      requestedMinutes <= end &&
      ((requestedMinutes - start) % 30 === 0 || requestedMinutes === end)
    );
  });
};
