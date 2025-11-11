import React, { useState, useEffect } from "react";
import NotificationBell from "./NotificationBell";
import {
  Home,
  ShoppingCart,
  Package,
  Tag,
  BarChart3,
  Settings,
  LogOut,
  User,
  Menu,
} from "lucide-react";
import Navbar from "./Navbar";
import { useNotificationContext } from "../context/NotificationContextProvider"; // adjust path

const Layout = ({
  children,
  currentPage,
  onPageChange,
  onLogout,
  darkMode,
  onToggleTheme,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { refreshTrigger } = useNotificationContext();
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  useEffect(() => {
    setLastRefreshed(new Date());
  }, [refreshTrigger]);

  const navItems = [
    { name: "dashboard", label: "Dashboard", icon: <Home size={20} /> },
    { name: "orders", label: "Orders", icon: <ShoppingCart size={20} /> },
    { name: "products", label: "Products", icon: <Package size={20} /> },
    { name: "coupons", label: "Coupons", icon: <Tag size={20} /> },
    { name: "reports", label: "Reports", icon: <BarChart3 size={20} /> },
    { name: "notifications", label: "Notifications", icon: <Home size={20} /> },
    { name: "settings", label: "Settings", icon: <Settings size={20} /> },
    { name: "profile", label: "Profile", icon: <User size={20} /> },
  ];

  return (
    <div
      className={`flex h-screen ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"
      }`}
    >
      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 w-64 ${
          darkMode ? "bg-gray-800" : "bg-gray-200"
        } z-20 flex flex-col justify-between`}
      >
        {/* Branding */}
        <div
          className={`flex items-center gap-2 px-4 py-4 border-b ${
            darkMode ? "border-gray-700" : "border-gray-400"
          }`}
        >
          <img src="/favicon.png" alt="Logo" className="h-10 w-10 object-contain" />
          <span className="text-md font-bold">MARKETnBASKET</span>
        </div>

        {/* Navigation Buttons */}
        <nav className="flex flex-col p-4 space-y-2 mt-4 flex-grow">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                onPageChange(item.name);
                if (window.innerWidth < 768) setIsSidebarOpen(false);
              }}
              className={`flex items-center gap-3 px-4 py-2 rounded-md transition-colors ${
                currentPage === item.name
                  ? "bg-blue-600 text-white"
                  : darkMode
                  ? "hover:bg-gray-700 text-gray-200"
                  : "hover:bg-blue-100 text-gray-900"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* ✅ Logout button at bottom */}
        <div className="p-4 border-t border-gray-400 dark:border-gray-700">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-red-600 hover:bg-red-500 text-white transition"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isSidebarOpen ? "md:ml-64" : "ml-0"
        }`}
      >
        {/* Navbar */}
        <Navbar
          darkMode={darkMode}
          onToggleTheme={onToggleTheme}
          onLogout={onLogout}
          onPageChange={onPageChange}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        {/* Header (Top Navbar) */}
        <header
          className={`fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-6 py-4 shadow-md ${
            darkMode
              ? "bg-gray-900 text-white"
              : "bg-white text-gray-900 border-b border-gray-200"
          }`}
        >
          <div className="flex items-center gap-3">
            {/* Hamburger */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-md hover:bg-gray-600/20"
            >
              <Menu size={22} />
            </button>

            {/* Logo + Title */}
            <div className="flex items-center gap-3">
              <img src="/favicon.png" alt="Logo" className="h-8 w-8 object-contain" />
              <span className="text-s font-bold tracking-wide">
                MARKETnBASKET MART
              </span>
            </div>
          </div>

          {/* Notification Bell */}
          <div className="flex items-center gap-4">
            <NotificationBell onClick={() => onPageChange("notifications")} />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 mt-20">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
