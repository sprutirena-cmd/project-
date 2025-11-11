import express from "express";
import mongoose from "mongoose";
import Order from "../models/order.js";
import Product from "../models/Product.js";
import Notification from "../models/Notification.js";
import { updateMonthlyStats } from "../utils/updateMonthlyStats.js";

const router = express.Router();

// ----------------- Create New Order -----------------
router.post("/", async (req, res) => {
  try {
    const { customerName, customerEmail, customerPhone, address, status } = req.body;
    let { products, items } = req.body;

    // Normalize items → products
    if (!products && items) {
      products = items.map(i => ({
        productId: i._id || i.productId,
        quantity: i.quantity || 1
      }));
    }

    // Validation
    if (!customerName || !products || products.length === 0) {
      return res.status(400).json({ message: "customerName and products/items are required" });
    }

    let totalAmount = 0;

    // Validate products & calculate total
    for (let p of products) {
      if (!mongoose.Types.ObjectId.isValid(p.productId)) {
        return res.status(400).json({ message: `Invalid productId: ${p.productId}` });
      }

      const product = await Product.findById(p.productId);
      if (!product) {
        return res.status(400).json({ message: `Product not found: ${p.productId}` });
      }

      p.price = product.price;
      p.productName = product.name;
      totalAmount += product.price * (p.quantity || 1);
    }

    const order = new Order({
      customerName,
      customerEmail,
      customerPhone,
      products,
      totalAmount,
      status: status || "pending",
      address
    });

    const savedOrder = await order.save();

    // Create notification
    const notification = new Notification({
      type: "order",
      title: "New Order Received",
      message: `Order #${savedOrder._id} from ${savedOrder.customerName} worth ₹${savedOrder.totalAmount} is waiting for approval`,
      priority: "high"
    });
    await notification.save();

    // Emit real-time event safely
    if (req.io) req.io.emit("new-notification", notification);

    // Update monthly stats
    const orderDate = savedOrder.createdAt || new Date();
    await updateMonthlyStats(orderDate.getMonth() + 1, orderDate.getFullYear());

    return res.status(201).json(savedOrder);

  } catch (error) {
    console.error("Error creating order:", error);
    return res.status(500).json({ message: "Error creating order", error: error.message });
  }
});

// ----------------- Get All Orders -----------------
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("products.productId", "name price");

    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Error fetching orders", error: error.message });
  }
});

// ----------------- Update Order Status -----------------
router.patch("/update-status/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) return res.status(404).json({ message: "Order not found" });

    // Emit real-time event safely
    if (req.io) req.io.emit("orderStatusUpdated", order);

    // Update monthly stats if status is accepted
    if (status === "accepted") {
      const orderDate = order.createdAt || new Date();
      await updateMonthlyStats(orderDate.getMonth() + 1, orderDate.getFullYear());
    }

    res.json(order);
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ message: "Error updating order status", error: error.message });
  }
});

// ----------------- Hourly Stats -----------------
router.get("/stats/hourly", async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: { $hour: "$createdAt" },
          orders: { $sum: 1 },
          revenue: { $sum: "$totalAmount" },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    // Fill missing hours
    const result = Array.from({ length: 24 }, (_, i) => {
      const hourData = stats.find((s) => s._id === i);
      return {
        hour: i,
        orders: hourData ? hourData.orders : 0,
        revenue: hourData ? hourData.revenue : 0,
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Error fetching hourly stats:", error);
    res.status(500).json({ message: "Error fetching hourly stats", error: error.message });
  }
});

export default router;

