import nodemailer from "nodemailer";

export const sendOrderEmail = async (order) => {
  const {
    SMTP_HOST,
    SMTP_PORT = "587",
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
  } = process.env;
  const port = Number(SMTP_PORT);

  if (
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("SMTP configuration is incomplete or invalid");
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const pickupDate = new Date(order.pickupDate).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const totalPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(order.totalPrice);

  const subtotal = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(order.subtotal ?? order.totalPrice);
  const processingFee = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(order.processingFee ?? 0);

  const [hour24, minute] = order.pickupTime.split(":").map(Number);
  const pickupTime = `${hour24 % 12 || 12}:${String(minute).padStart(2, "0")} ${
    hour24 < 12 ? "AM" : "PM"
  }`;

  const drinks = order.drinks.map((drink) => {
    const toppings =
      Array.isArray(drink.toppings) && drink.toppings.length
        ? `; Toppings: ${drink.toppings.join(", ")}`
        : "";
    return `${drink.quantity} x ${drink.name} - Sugar: ${drink.sugar}, Ice: ${drink.ice}${toppings}`;
  });

  const ownerEmail = SMTP_USER.trim();
  const recipients = {
    from: SMTP_FROM || SMTP_USER,
    to: order.email,
    subject: `Thank you Berry Matcha!`,
    text: [
      "Your Berry Matcha order has been received.",
      " ",
      `Order ID: ${order._id}`,
      " ",
      `Name: ${order.name}`,
      `Location: ${order.location} at ${order.locationAddress}`,
      `Subtotal: ${subtotal}`,
      `Card processing fee: ${processingFee}`,
      `Total charged: ${totalPrice}`,
      `Pickup: ${pickupDate} at ${pickupTime}`,
      "Drinks:",
      ...drinks,
      `Additional Comment: ${order.comment}`,
      " ",
      "Thank you Berry Matcha!",
      " ",
      "If you have any questions, contact us at crystal0323lin@gmail.com or call us at +1 425-757-7587.",
    ].join("\n"),
  };
  // if (ownerEmail.toLowerCase() !== order.email.trim().toLowerCase()) {
  //   recipients.bcc = ownerEmail;
  // }

  recipients.bcc = "crystal0323lin@gmail.com";

  await transporter.sendMail(recipients);
};
