import express from "express";
import Order from "../models/order.js";
import Product from "../models/product.js";

const router = express.Router();

// Helper: last 12 months
const getLast12Months = () => {
  const months = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }
  return months;
};

// ----------------- Monthly Stats -----------------
router.get("/monthly", async (req, res) => {
  try {
    const months = getLast12Months();
    const startDate = new Date(months[0].year, months[0].month - 1, 1);

    const orders = await Order.find({ createdAt: { $gte: startDate } });

    const monthlyData = months.map((m) => ({
      month: m.month,
      year: m.year,
      revenue: 0,
      orders: 0,
      activeCustomers: 0,
    }));

    const customerSetPerMonth = Array(12).fill(0).map(() => new Set());

    orders.forEach((order) => {
      const date = new Date(order.createdAt);
      const monthIndex = months.findIndex(
        (m) => m.year === date.getFullYear() && m.month === date.getMonth() + 1
      );
      if (monthIndex !== -1) {
        monthlyData[monthIndex].revenue += order.totalAmount || 0;
        monthlyData[monthIndex].orders += 1;
        if (order.customerEmail) customerSetPerMonth[monthIndex].add(order.customerEmail);
      }
    });

    monthlyData.forEach((m, idx) => {
      m.activeCustomers = customerSetPerMonth[idx].size;
    });

    res.json(monthlyData);
  } catch (err) {
    console.error("Error fetching monthly stats:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ----------------- Order Status -----------------
router.get("/order-status", async (req, res) => {
  try {
    const orders = await Order.find({});
    const statusCounts = { pending: 0, accepted: 0, rejected: 0 };

    orders.forEach((order) => {
      if (order.status && statusCounts[order.status] !== undefined) {
        statusCounts[order.status]++;
      }
    });

    res.json(statusCounts);
  } catch (err) {
    console.error("Error fetching order status:", err);
    res.status(500).json({ message: "Server error" });
  }
});

//----------------- Top Customers -----------------
router.get("/top-customers", async (req, res) => {
  try {
    const now = new Date();
    const past12Months = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const topCustomers = await Order.aggregate([
      { $match: { createdAt: { $gte: past12Months } } },
      {
        $group: {
          _id: "$customerEmail",
          totalSpent: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
    ]);

    res.json(topCustomers);
  } catch (err) {
    console.error("Error fetching top customers:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ----------------- Hourly Stats -----------------
router.get("/hourly", async (req, res) => {
  try {
    const todayUTC = new Date();
    todayUTC.setUTCHours(0, 0, 0, 0);

    const orders = await Order.find({ createdAt: { $gte: todayUTC } });

    const hourlyStats = Array(24).fill(0);

    orders.forEach((order) => {
      const utcDate = order.createdAt;
      const istDate = new Date(utcDate.getTime() + 5.5 * 60 * 60 * 1000);
      const hour = istDate.getHours();
      hourlyStats[hour]++;
    });

    res.json(hourlyStats);
  } catch (err) {
    console.error("Error fetching hourly stats:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;



