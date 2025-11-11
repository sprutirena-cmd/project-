import cron from "node-cron";
import Order from "./models/order.js";
import MonthlyStats from "./models/monthlyStats.js";
import express from "express";
const router = express.Router();


export const scheduleMonthlyStats = () => {
  // Runs at 11:59 PM on the last day of each month
  cron.schedule("59 23 28-31 * *", async () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    // Ensure we run only on the last day of the month
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);

    if (tomorrow.getDate() !== 1) return;

    try {
      // Get all orders for the current month
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0, 23, 59, 59);

      const orders = await Order.find({
        createdAt: { $gte: startOfMonth, $lte: endOfMonth },
      }).populate("products.productId");

      const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
      const totalOrders = orders.length;
      const activeCustomers = new Set(orders.map((o) => o.customerName)).size;

      // Save to MonthlyStats
      const stats = new MonthlyStats({
        year,
        month,
        revenue: totalRevenue,
        orders: totalOrders,
        activeCustomers,
      });

      await stats.save();
      console.log(`📊 Monthly stats saved for ${month}/${year}`);
    } catch (err) {
      console.error("Error saving monthly stats:", err);
    }
  });
};
// ----------------- Manual Trigger: Save Monthly Stats -----------------
router.post("/save-monthly", async (req, res) => {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);

    const orders = await Order.find({
      createdAt: { $gte: startOfMonth, $lte: endOfMonth },
    });

    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalOrders = orders.length;
    const activeCustomers = new Set(orders.map((o) => o.customerEmail || o.customerName)).size;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const stats = new MonthlyStats({
      year,
      month,
      revenue: totalRevenue,
      orders: totalOrders,
      avgOrderValue,
      activeCustomers,
    });

    await stats.save();

    res.json({ message: "Monthly stats saved manually", stats });
  } catch (err) {
    console.error("Error saving monthly stats manually:", err);
    res.status(500).json({ message: "Server error" });
  }
});
export default router;
