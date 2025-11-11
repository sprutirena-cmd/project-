import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const router = express.Router();

/**
 * GET /api/products/paginated
 * Query params:
 *  - page (default 1)
 *  - limit (default 50)
 *  - search (optional)
 *  - category (optional)
 *  - type (optional: Veg | Non-Veg)
 */
router.get("/paginated", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 50);
    const skip = (page - 1) * limit;

    const { search = "", category, type } = req.query;

    // Build filter
    const filter = {};
    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { name: regex },
        { description: regex },
        { brand: regex },
        { category: regex },
      ];
    }
    if (category && category !== "all") filter.category = category;
    if (type && ["Veg", "Non-Veg"].includes(type)) filter.type = type;

    console.log("Fetching paginated products:", { page, limit, skip, search, category, type });

    const [products, total] = await Promise.all([
      Product.find(filter).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);

    res.json({ products, total, page, limit });
  } catch (err) {
    console.error("Error in /paginated route:", err);
    res.status(500).json({ message: "Server error while fetching products", error: err.message });
  }
});

/**
 * GET /api/products
 * Optional query params: search, category, type
 */
router.get("/", async (req, res) => {
  try {
    const { search = "", category, type } = req.query;
    const filter = {};
    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { name: regex },
        { description: regex },
        { brand: regex },
        { category: regex },
      ];
    }
    if (category && category !== "all") filter.category = category;
    if (type && ["Veg", "Non-Veg"].includes(type)) filter.type = type;

    const products = await Product.find(filter).lean();
    res.json(products);
  } catch (err) {
    console.error("Error fetching products list:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * GET /api/products/:id
 */
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid product id" });

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (err) {
    console.error("Error fetching product by id:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * POST /api/products
 */
router.post("/", async (req, res) => {
  try {
    const { name, price, category, type } = req.body;
    if (!name || price == null || !category) {
      return res
        .status(400)
        .json({ message: "Missing required fields: name, price, or category" });
    }

    // Ensure type defaults to "Veg" if not provided
    const productData = {
      ...req.body,
      type: ["Veg", "Non-Veg"].includes(type) ? type : "Veg",
    };

    const product = new Product(productData);
    const saved = await product.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Error creating product:", err);
    res
      .status(500)
      .json({ message: "Server error while creating product", error: err.message });
  }
});

/**
 * PUT /api/products/:id
 */
router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid product id" });

    const updateData = { ...req.body };
    if (updateData.type && !["Veg", "Non-Veg"].includes(updateData.type)) {
      delete updateData.type; // ignore invalid value
    }

    const updated = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: "Product not found" });

    console.log("Product updated:", id);
    res.json(updated);
  } catch (err) {
    console.error("Error updating product:", err);
    res.status(400).json({ message: "Error updating product", error: err.message });
  }
});

/**
 * DELETE /api/products/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid product id" });

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });

    console.log("Product deleted:", id);
    res.json({ message: "Product deleted", deletedId: id });
  } catch (err) {
    console.error("Error deleting product:", err);
    res
      .status(500)
      .json({ message: "Error deleting product", error: err.message });
  }
});

export default router;




