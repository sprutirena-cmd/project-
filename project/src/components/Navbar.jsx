import React from "react";
import { Menu, Moon } from "lucide-react";
import NotificationBell from "./NotificationBell";

const Navbar = ({ toggleSidebar, darkMode, onToggleTheme }) => {
  return (
    <nav
      className={`flex items-center justify-between fixed top-0 left-0 right-0 z-30 px-6 py-4 shadow-md ${
        darkMode
          ? "bg-gray-900 text-white"
          : "bg-white text-gray-900 border-b border-gray-200"
      }`}
    >
      {/* Left Section: Hamburger + Logo */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="md:hidden p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          <Menu size={24} />
        </button>
        <div className="flex items-center gap-2">
          <img src="/favicon.png" alt="Logo" className="h-2 w-2" />
          <span className="font-bold text-lg">MARKETnBASKET MART</span>
        </div>
      </div>

      {/* Right Section: Notification + Dark Mode */}
      <div className="flex items-center gap-4">
        <NotificationBell />
        <button
          onClick={onToggleTheme}
          className="flex items-center gap-2 px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white"
        >
          <Moon size={16} /> {darkMode ? "Light" : "Dark"}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;


