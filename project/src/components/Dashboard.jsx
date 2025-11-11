import React, { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  Filler,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import {
  ShoppingCart,
  Package,
  Tag,
  TrendingUp,
  IndianRupeeIcon,
  CheckCircle,
  Bell,
} from "lucide-react";
import api, { getSettings } from "../api/api"; // Axios instance

// Register chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = ({ onPageChange }) => {
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? "Good Morning"
      : currentHour < 18
      ? "Good Afternoon"
      : "Good Evening";

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const [orders, setOrders] = useState([]);
  const [deliveredCount, setDeliveredCount] = useState(0);
  const [activeCoupons, setActiveCoupons] = useState(0);
  const [settings, setSettings] = useState(null);
  const [notifications, setNotifications] = useState([]);

  // ✅ Fetch orders
  const fetchOrders = async () => {
    try {
      const data = await api.get("/orders");
      const formatted = data.map((o) => ({
        ...o,
        createdAt: new Date(o.createdAt),
        updatedAt: new Date(o.updatedAt),
      }));
      setOrders(formatted);
      updateDeliveredCount(formatted);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  // ✅ Fetch coupons
  const fetchCoupons = async () => {
    try {
      const data = await api.get("/coupons");
      const active = data.filter(
        (c) => c.isActive && new Date(c.expiryDate) > new Date()
      );
      setActiveCoupons(active.length);
    } catch (err) {
      console.error("Error fetching coupons:", err);
    }
  };

  // ✅ Fetch settings
  const fetchSettings = async () => {
    try {
      const data = await getSettings();
      setSettings(data);
    } catch (err) {
      console.error("Error fetching settings:", err);
    }
  };

  // ✅ Fetch notifications
  const fetchNotifications = async () => {
    try {
      const data = await api.get("/notifications");
      setNotifications(data);
      console.log("🔔 Notifications fetched:", data);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchCoupons();
    fetchSettings();
    fetchNotifications();

    const interval = setInterval(() => {
      fetchOrders();
      fetchCoupons();
      fetchSettings();
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const updateDeliveredCount = (ordersList) => {
    const count = ordersList.filter(
      (o) =>
        o.status === "delivered" &&
        o.createdAt.toDateString() === new Date().toDateString()
    ).length;
    setDeliveredCount(count);
  };

  // Stats calculations
  const todaysOrders = orders.filter(
    (o) => o.createdAt.toDateString() === new Date().toDateString()
  );
  const todaysRevenue = todaysOrders.reduce((acc, o) => acc + o.totalAmount, 0);
  const totalProducts = 7000; // Static example

  const getLocalHour = (date) => new Date(date).getHours();
  const hours = Array.from({ length: 24 }, (_, i) =>
    `${i.toString().padStart(2, "0")}:00`
  );
  const hourlyOrders = hours.map((_, idx) =>
    todaysOrders.filter((o) => getLocalHour(o.createdAt) === idx).length
  );
  const hourlyRevenue = hours.map((_, idx) =>
    todaysOrders
      .filter((o) => getLocalHour(o.createdAt) === idx)
      .reduce((acc, o) => acc + o.totalAmount, 0)
  );

  const ordersChartData = {
    labels: hours,
    datasets: [
      {
        label: "Orders",
        data: hourlyOrders,
        backgroundColor: "rgba(16, 163, 74, 0.8)",
        borderColor: "rgb(16, 163, 74)",
        borderWidth: 1,
      },
    ],
  };

  const salesChartData = {
    labels: hours,
    datasets: [
      {
        label: "Revenue (₹)",
        data: hourlyRevenue,
        borderColor: "rgb(37, 99, 235)",
        backgroundColor: "rgba(37, 99, 235, 0.1)",
        borderWidth: 2,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: "top" } },
    scales: { y: { beginAtZero: true } },
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 shadow-md">
        <h2 className="text-2xl font-bold">{greeting}, Admin 👋</h2>
        <p className="text-sm opacity-90">{today}</p>

        {/* Settings summary */}
        <div className="mt-4 flex items-center gap-4">
          {settings ? (
            <div className="">
              <div>
                {/* <p className="text-xs text-white/90">Minimum Order</p>
                <p className="text-lg font-semibold">
                  ₹{settings.minOrderAmount}
                </p> */}
                {/* <p className="text-xs text-white/80">
                  {settings.isMinOrderEnabled ? "Enabled" : "Disabled"}
                </p> */}
              </div>
            </div>
          ) : (
            <div className="text-white/80">Min order: loading…</div>
          )}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Today’s Orders */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today’s Orders</p>
              <p className="text-3xl font-bold text-gray-900">
                {todaysOrders.length}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <ShoppingCart className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <button
            onClick={() => onPageChange("orders")}
            className="mt-4 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            View all orders →
          </button>
        </div>

        {/* Total Products */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-3xl font-bold text-gray-900">
                {totalProducts}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <button
            onClick={() => onPageChange("products")}
            className="mt-4 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Manage products →
          </button>
        </div>

        {/* Active Coupons */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Coupons</p>
              <p className="text-3xl font-bold text-gray-900">
                {activeCoupons}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Tag className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <button
            onClick={() => onPageChange("coupons")}
            className="mt-4 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            View coupons →
          </button>
        </div>

        {/* Today’s Revenue */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Today’s Revenue
              </p>
              <p className="text-3xl font-bold text-gray-900">
                ₹{todaysRevenue.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <IndianRupeeIcon className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">
              +12.5% vs yesterday
            </span>
          </div>
        </div>

        {/* Delivered Orders */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Completed Orders Today
              </p>
              <p className="text-3xl font-bold text-gray-900">
                {deliveredCount}
              </p>
              <p className="mt-4 text-sm text-blue-600 hover:text-blue-800 font-medium">
                orders delivered
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Hourly Revenue (Today)
          </h3>
          <Line data={salesChartData} options={chartOptions} />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Hourly Orders (Today)
          </h3>
          <Bar data={ordersChartData} options={chartOptions} />
        </div>
      </div>

      {/* 🔔 Notifications Panel */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Latest Notifications</h3>
        </div>
        {notifications.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {notifications.slice(0, 5).map((n) => (
              <li key={n._id} className="py-2 text-sm text-gray-700">
                {n.message}
                <span className="text-xs text-gray-500 ml-2">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 text-sm">No recent notifications.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

