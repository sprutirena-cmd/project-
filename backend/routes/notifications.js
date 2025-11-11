import express from "express";
import Notification from "../models/Notification.js";

const router = express.Router();

// 🟢 Get all notifications
router.get("/", async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🟢 Create new notification (with real-time emit)
router.post("/", async (req, res) => {
  try {
    const newNotification = new Notification({
      ...req.body,
      isRead: false // ensure unread by default
    });
    const saved = await newNotification.save();

    // 🔥 Emit to all connected clients (real-time update)
    if (req.io) {
      req.io.emit("new-notification", saved); // match frontend event name
    }

    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 🟢 Mark single as read
router.patch("/:id/read", async (req, res) => {
  try {
    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 🟢 Mark all as read (return updated list)
router.patch("/mark-all-read", async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    const updatedNotifications = await Notification.find().sort({ createdAt: -1 });
    res.json(updatedNotifications); // ✅ send full list to frontend
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🟢 Delete notification
router.delete("/:id", async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// 🟢 Get unread count (for persistence)
router.get("/unread-count", async (req, res) => {
  try {
    const count = await Notification.countDocuments({ isRead: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


export default router;
