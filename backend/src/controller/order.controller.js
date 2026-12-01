import Order from "../model/order.model.js";
import { toPickupDateTime } from "../config/pickupDateTime.js";

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCalendarOrders = async (_req, res) => {
  try {
    const orders = await Order.find(
      {},
      {
        name: 1,
        pickupDate: 1,
        pickupTime: 1,
        location: 1,
        drinks: 1,
        status: 1,
      },
    )
      .sort({ pickupDate: 1 })
      .lean();

    const events = orders.map((order) => {
      const date = new Date(order.pickupDate).toISOString().slice(0, 10);
      const [hour, minute] = order.pickupTime.split(":").map(Number);
      const start = toPickupDateTime(date, order.pickupTime);
      const end = new Date(start.getTime() + 30 * 60 * 1000);
      const drinkSummary = order.drinks
        .map((drink) => `${drink.quantity}x ${drink.name}`)
        .join(", ");

      return {
        start,
        end,
        title: `${order.name} - ${order.location} (${hour}:${String(minute).padStart(2, "0")})`,
        orderId: order._id,
        status: order.status,
        drinkSummary,
      };
    });

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOrder = async (req, res) => {
  try {
    const order = new Order(req.body);
    const newOrder = await order.save();
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body);
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: "Order successfully deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
