import express from "express";
import Notification from "../models/Notification.js";

const router = express.Router();

// 📦 Get all notifications (sorted by latest first)
router.get("/", async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch notifications", error: err.message });
  }
});

// 🔵 Get count of unread notifications
router.get("/unread-count", async (req, res) => {
  try {
    const count = await Notification.countDocuments({ isRead: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: "Failed to get unread count", error: err.message });
  }
});

// 🟢 Mark all as read
router.patch("/mark-all-read", async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { $set: { isRead: true } });
    const updatedList = await Notification.find().sort({ createdAt: -1 });
    res.json(updatedList); // send full updated list
  } catch (err) {
    res.status(500).json({ message: "Failed to mark all read", error: err.message });
  }
});

// 🟢 Mark single notification as read
router.patch("/:id/read", async (req, res) => {
  try {
    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to mark as read", error: err.message });
  }
});

// 🗑️ Delete single notification
router.delete("/:id", async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete notification", error: err.message });
  }
});

export default router;



