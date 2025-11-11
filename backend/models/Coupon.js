import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },       // Coupon code
    discount: { type: Number, required: true },                 // Discount percentage
    minAmount: { type: Number, default: 0 },                    // Minimum order amount to apply coupon
    expiryDate: { type: Date, required: true },                 // Expiry date
    isActive: { type: Boolean, default: true },                 // Active or not
    usageLimit: { type: Number, default: 100 },                 // Maximum usage allowed
    usedCount: { type: Number, default: 0 }                     // Times used
  },
  { timestamps: true }
);

// Auto deactivate expired coupons before saving
couponSchema.pre("save", function (next) {
  if (this.expiryDate && this.expiryDate < new Date()) {
    this.isActive = false;
  }
  next();
});

// Prevent OverwriteModelError if hot-reloading
const Coupon = mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);

export default Coupon;



