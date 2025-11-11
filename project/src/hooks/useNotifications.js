// src/hooks/useNotifications.js
import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import api from "../api/api.js";

// Persistent socket connection
const socket = io("http://localhost:5000");

const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Helper to sanitize notifications
  const sanitizeNotification = (n) => {
    if (!n) return null; // skip null/undefined
    return {
      _id: n._id || Date.now().toString(),
      title: n.title || "No Title",
      message: n.message || "",
      isRead: n.isRead ?? false, // ensure boolean
      ...n,
    };
  };

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      const list = (res.data || [])
        .map(sanitizeNotification)
        .filter(Boolean); // remove nulls
      setNotifications(list);
      setUnreadCount(list.filter((n) => !n.isRead).length);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Listen for real-time notifications
    socket.on("new-notification", (notification) => {
      const list = (Array.isArray(notification) ? notification : [notification])
        .map(sanitizeNotification)
        .filter(Boolean);
      setNotifications((prev = []) => {
        const updated = [...list, ...prev];
        setUnreadCount(updated.filter((n) => !n.isRead).length);
        return updated;
      });
    });

    return () => socket.off("new-notification");
  }, []);

  // Mark single notification as read
  const markAsRead = async (id) => {
    try {
      const res = await api.patch(`/notifications/${id}/read`);
      const updated = sanitizeNotification(res.data);
      setNotifications((prev = []) => {
        const updatedList = prev
          .map((n) => (n && n._id === id ? updated : n))
          .filter(Boolean);
        setUnreadCount(updatedList.filter((n) => !n.isRead).length);
        return updatedList;
      });
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  // Delete single notification (updated: recalc unreadCount)
  const deleteNotification = async (id) => {
    try {
      setNotifications((prev = []) => {
        const updated = prev.filter((n) => n && n._id !== id);
        setUnreadCount(updated.filter((n) => !n.isRead).length);
        return updated;
      });

      // Tell backend to delete
      await api.delete(`/notifications/${id}`);
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  // Mark all notifications as read
  const markAllRead = async () => {
    try {
      const res = await api.patch("/notifications/mark-all-read");
      const updatedList = (res.data || [])
        .map(sanitizeNotification)
        .filter(Boolean);
      setNotifications(updatedList);
      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  };

  return {
    notifications,
    unreadCount,
    markAsRead,
    deleteNotification,
    markAllRead,
    fetchNotifications,
  };
};

export default useNotifications;



