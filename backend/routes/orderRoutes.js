// routes/orderRoutes.js
import express from "express";
import Order from "../models/order.js";

const router = express.Router();

// ----------------------
// CREATE NEW ORDER
// ----------------------
router.post("/", async (req, res) => {
  try {
    const { customerName, products, totalAmount, status } = req.body;

    if (!customerName || !products || products.length === 0) {
      return res.status(400).json({ message: "customerName and products are required" });
    }

    const order = new Order({
      customerName,
      products,
      totalAmount,
      status: status || "pending",
    });

    const savedOrder = await order.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create order", error });
  }
});

// ----------------------
// GET ALL ORDERS
// ----------------------
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch orders", error });
  }
});

// ----------------------
// UPDATE ORDER STATUS
// ----------------------
router.patch("/update-status/:id", async (req, res) => {
  try {
    const orderId = req.params.id;
    const { status } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update status", error });
  }
});

// ----------------------
// HOURLY STATS (24 hours)
// ----------------------
router.get("/stats/hourly", async (req, res) => {
  try {
    const now = new Date();

    const stats = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            $lte: now,
          },
        },
      },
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
    const fullStats = Array.from({ length: 24 }, (_, i) => {
      const hourData = stats.find((s) => s._id === i);
      return {
        hour: i,
        orders: hourData ? hourData.orders : 0,
        revenue: hourData ? hourData.revenue : 0,
      };
    });

    res.json(fullStats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch hourly stats", error });
  }
});

export default router;
