import express from "express";
import Setting from "../models/Setting.js";

const router = express.Router();

// GET settings (only one document)
router.get("/", async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = new Setting(); // create default settings if none
      await settings.save();
    }
    res.json(settings);
  } catch (err) {
    console.error("Error fetching settings:", err);
    res.status(500).json({ message: "Error fetching settings", error: err.message });
  }
});

// PUT update settings
router.put("/", async (req, res) => {
  try {
    const updateData = req.body;

    let settings = await Setting.findOne();
    if (!settings) {
      settings = new Setting(updateData);
    } else {
      // update store fields safely
      settings.store.name = updateData.store?.name ?? settings.store.name;
      settings.store.contact = updateData.store?.contact ?? settings.store.contact;
      settings.store.email = updateData.store?.email ?? settings.store.email;
      settings.store.address = updateData.store?.address ?? settings.store.address;
      settings.store.logo = updateData.store?.logo ?? settings.store.logo;
      settings.store.businessHours = updateData.store?.businessHours ?? settings.store.businessHours;

      // update minimum order settings (new)
      if (typeof updateData.minOrderAmount !== "undefined") {
        // ensure numeric and >= 0
        const amt = Number(updateData.minOrderAmount);
        settings.minOrderAmount = Number.isFinite(amt) && amt >= 0 ? amt : settings.minOrderAmount;
      }

      if (typeof updateData.isMinOrderEnabled !== "undefined") {
        settings.isMinOrderEnabled = !!updateData.isMinOrderEnabled;
      }
    }

    const saved = await settings.save();
    res.json(saved);
  } catch (err) {
    console.error("Error updating settings:", err);
    res.status(500).json({ message: "Error updating settings", error: err.message });
  }
});

export default router;







