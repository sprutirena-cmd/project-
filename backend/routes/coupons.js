import express from "express";
import Coupon from "../models/Coupon.js";

const router = express.Router();

// GET all coupons (auto-deactivate expired ones)
router.get("/", async (req, res) => {
  try {
    let coupons = await Coupon.find().sort({ createdAt: -1 });
    const now = new Date();

    coupons = await Promise.all(
      coupons.map(async (coupon) => {
        if (coupon.expiryDate < now && coupon.isActive) {
          coupon.isActive = false;
          await coupon.save();
        }
        return coupon;
      })
    );

    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new coupon
router.post("/", async (req, res) => {
  try {
    const { code, discount, minAmount, expiryDate, isActive, usageLimit } = req.body;

    const newCoupon = new Coupon({
      code,
      discount,
      minAmount: minAmount || 0,
      expiryDate,
      isActive: typeof isActive === 'boolean' ? isActive : true,
      usageLimit: usageLimit || 100
    });

    const savedCoupon = await newCoupon.save();
    res.status(201).json(savedCoupon);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update coupon by id
router.put("/:id", async (req, res) => {
  try {
    const { code, discount, minAmount, expiryDate, isActive, usageLimit } = req.body;

    let updatedCoupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      { code, discount, minAmount, expiryDate, isActive, usageLimit },
      { new: true }
    );

    if (!updatedCoupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }

    if (updatedCoupon.expiryDate < new Date() && updatedCoupon.isActive) {
      updatedCoupon.isActive = false;
      await updatedCoupon.save();
    }

    res.json(updatedCoupon);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE coupon by id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Coupon.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Coupon not found" });
    res.json({ message: "Coupon deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;






