import mongoose from "mongoose";

const monthlyStatsSchema = new mongoose.Schema(
  {
    month: { type: Number, required: true }, // 1-12
    year: { type: Number, required: true },
    revenue: { type: Number, default: 0 },
    orders: { type: Number, default: 0 },
    avgOrderValue: { type: Number, default: 0 },
    activeCustomers: { type: Number, default: 0 },

    // --- Top Products ---
    topProducts: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: { type: String },
        totalSold: { type: Number, default: 0 },
      },
    ],

    // --- Sales by Category ---
    salesByCategory: [
      {
        category: { type: String },
        totalSales: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

const MonthlyStats =
  mongoose.models.MonthlyStats || mongoose.model("MonthlyStats", monthlyStatsSchema);

export default MonthlyStats;
