import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "./models/Admin.js"; // adjust path if needed

await mongoose.connect("mongodb://127.0.0.1:27017/MartDB"); // replace YOUR_DB_NAME

const newPassword = "MyNewStrongP@ssw0rd";
const hashed = await bcrypt.hash(newPassword, 10);

const admin = await Admin.findOne(); // get your admin
admin.password = hashed; // overwrite old password
await admin.save();

console.log("Password updated successfully");
process.exit();


