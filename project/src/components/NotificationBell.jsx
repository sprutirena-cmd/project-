import React, { useState, useRef, useEffect } from "react";
import { Bell, Trash2 } from "lucide-react";
import useNotifications from "../hooks/useNotifications";

const NotificationBell = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    deleteNotification,
    markAllRead,
  } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggleDropdown = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    await markAsRead(id);
    setIsOpen(false); // close dropdown after marking read
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Icon */}
      <button
        onClick={toggleDropdown}
        className="relative p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
      >
        <Bell className="w-6 h-6 text-gray-700 dark:text-gray-200" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-[95vw] sm:w-80 max-w-sm bg-white dark:bg-gray-800 shadow-lg rounded-xl p-3 z-50">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Notifications
            </h3>
            {notifications.some((n) => n?.isRead === false) && (
              <button
                onClick={markAllRead}
                className="text-sm text-blue-600 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[60vh] sm:max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            {notifications.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No notifications
              </p>
            ) : (
              notifications.map((n) => {
                if (!n) return null; // skip null notifications
                return (
                  <div
                    key={n._id}
                    className={`p-2 mb-1 rounded-lg flex justify-between items-center cursor-pointer transition-colors ${
                      n.isRead
                        ? "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                        : "bg-blue-50 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                    }`}
                  >
                    <div
                      className="flex-1"
                      onClick={() => {
                        if (!n.isRead) handleMarkAsRead(n._id);
                      }}
                    >
                      <p className="font-medium">{n.title}</p>
                      <p className="text-sm">{n.message}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // prevent marking read when deleting
                        deleteNotification(n._id);
                      }}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
                    >
                      <Trash2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

