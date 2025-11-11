import XLSX from "xlsx";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/product.js"; // adjust path if needed

dotenv.config();

// 1️⃣ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// 2️⃣ Read Excel file
const workbook = XLSX.readFile("products.xlsx"); // make sure this file is in backend folder
const sheetName = workbook.SheetNames[0];
const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

console.log(sheetData); // check if data is read correctly

// 3️⃣ Transform and insert into MongoDB
const products = sheetData.map((row) => ({
  name: row["name"] || "Unnamed",
  brand: row["brand"] || "Unknown",
  category: row["category"] || "General",
  price: Number(row["price"]) || 0,
  stock: Number(row["stock"]) || 0,
  description: row["discription"] || "",
  image: "" // leave empty for now, we will add images later
}));

Product.create(products)
  .then(() => {
    console.log("Products imported successfully!");
    mongoose.connection.close();
  })
  .catch((err) => console.log(err));



