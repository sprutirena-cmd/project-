import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },          // Product name
    description: { type: String },                   // Product details
    price: { type: Number, required: true },         // Product price
    category: { type: String, required: true },      // e.g. Fruits, Dairy, Snacks
    stock: { type: Number, default: 0 },             // Quantity available
    image: { type: String },                         // Product image URL
    brand: { type: String },                         // Optional brand field
    isFeatured: { type: Boolean, default: false },   // For highlighting products
  // ✅ New field for Veg/Non-Veg classification
    type: {
      type: String,
      enum: ["Veg", "Non-Veg"],
      default: "Veg",
      required: true,
    },
  },
  { timestamps: true }
);

// ✅ Prevent OverwriteModelError
const Product = mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;

