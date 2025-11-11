import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const adminSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  photoUrl: String,
  password: String,
});

// Hash password before saving
adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
adminSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate JWT method
adminSchema.methods.generateJWT = function () {
  return jwt.sign(
    { id: this._id },
    process.env.JWT_SECRET || "secret123",
    { expiresIn: "1d" }
  );
};

export default mongoose.model("Admin", adminSchema);



