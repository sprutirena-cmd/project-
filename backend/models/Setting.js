import mongoose from "mongoose";

const storeSchema = new mongoose.Schema({
  name: { type: String, required: true, default: "Market N Basket mart" },
  contact: { type: String, default: "+91 9876543210" },
  email: { type: String, default: "marketnbasket@gmail.com" },
  address: { type: String, default: "123 Commerce Street, Business District, Mumbai, Maharashtra - 400001" },
  logo: {
    type: String,
    default: "https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=200",
  },
  businessHours: {
    type: [String],
    default: ["Mon-Fri 9:00-18:00", "Sat 10:00-16:00", "Sun Closed"],
  },
});

const settingSchema = new mongoose.Schema(
  {
    store: { type: storeSchema, default: () => ({}) },

    // --- NEW: minimum order enforcement settings (admin manageable)
    minOrderAmount: { type: Number, default: 300 }, // ₹300 default
    isMinOrderEnabled: { type: Boolean, default: true }, // enable/disable rule
  },
  { timestamps: true }
);

const Setting = mongoose.models.Setting || mongoose.model("Setting", settingSchema);
export default Setting;


