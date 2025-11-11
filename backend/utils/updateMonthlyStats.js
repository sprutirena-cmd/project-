import MonthlyStats from "../models/monthlyStats.js";
import Order from "../models/order.js";
import Product from "../models/product.js";

/**
 * Update monthly stats for a given month and year.
 * If an order object is passed, it will update the stats incrementally.
 * @param {Object} order Optional order object
 */
export const updateMonthlyStats = async (month, year, order = null) => {
  // If month/year not provided and order exists, extract from order
  if ((!month || !year) && order) {
    const date = new Date(order.createdAt || Date.now());
    month = date.getMonth() + 1;
    year = date.getFullYear();
  }

  if (!month || !year) {
    console.error("Month and year are required for updateMonthlyStats");
    return;
  }

  // Find or create monthly stats document
  let monthly = await MonthlyStats.findOne({ month, year });
  if (!monthly) {
    monthly = new MonthlyStats({ month, year });
  }

  // If an order is passed, update incrementally
  if (order) {
    const products = Array.isArray(order.products) ? order.products : [];
    
    // Update revenue and orders
    monthly.revenue += order.totalAmount || 0;
    monthly.orders += 1;

    // Track active customers
    if (order.customerEmail) {
      monthly.activeCustomers += 1;
    }

    // Track top products & categories
    for (const item of products) {
      const product = await Product.findById(item.productId);
      if (!product) continue;

      // Top products
      const existingProduct = monthly.topProducts.find(
        (p) => String(p.productId) === String(item.productId)
      );
      if (existingProduct) {
        existingProduct.totalSold += item.quantity || 0;
        existingProduct.totalRevenue += (item.quantity || 0) * (item.price || 0);
      } else {
        monthly.topProducts.push({
          productId: item.productId,
          productName: product.name,
          totalSold: item.quantity || 0,
          totalRevenue: (item.quantity || 0) * (item.price || 0),
        });
      }

      // Category sales
      const existingCategory = monthly.categorySales.find(
        (c) => c.categoryName === product.category
      );
      if (existingCategory) {
        existingCategory.totalRevenue += (item.quantity || 0) * (item.price || 0);
      } else {
        monthly.categorySales.push({
          categoryName: product.category || "Unknown",
          totalRevenue: (item.quantity || 0) * (item.price || 0),
        });
      }
    }
  } else {
    // If no order is passed, recalculate stats for the whole month
    const orders = await Order.find({
      createdAt: {
        $gte: new Date(year, month - 1, 1),
        $lt: new Date(year, month, 1),
      },
    });

    monthly.revenue = 0;
    monthly.orders = 0;
    monthly.activeCustomers = 0;
    monthly.topProducts = [];
    monthly.categorySales = [];

    for (const o of orders) {
      const products = Array.isArray(o.products) ? o.products : [];
      monthly.revenue += o.totalAmount || 0;
      monthly.orders += 1;
      if (o.customerEmail) monthly.activeCustomers += 1;

      for (const item of products) {
        const product = await Product.findById(item.productId);
        if (!product) continue;

        // Top products
        const existingProduct = monthly.topProducts.find(
          (p) => String(p.productId) === String(item.productId)
        );
        if (existingProduct) {
          existingProduct.totalSold += item.quantity || 0;
          existingProduct.totalRevenue += (item.quantity || 0) * (item.price || 0);
        } else {
          monthly.topProducts.push({
            productId: item.productId,
            productName: product.name,
            totalSold: item.quantity || 0,
            totalRevenue: (item.quantity || 0) * (item.price || 0),
          });
        }

        // Category sales
        const existingCategory = monthly.categorySales.find(
          (c) => c.categoryName === product.category
        );
        if (existingCategory) {
          existingCategory.totalRevenue += (item.quantity || 0) * (item.price || 0);
        } else {
          monthly.categorySales.push({
            categoryName: product.category || "Unknown",
            totalRevenue: (item.quantity || 0) * (item.price || 0),
          });
        }
      }
    }
  }

  await monthly.save();
};


