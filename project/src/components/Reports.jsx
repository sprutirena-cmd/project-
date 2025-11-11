import React, { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import { TrendingUp, Package, Users, IndianRupeeIcon } from "lucide-react";
import api from "../api/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Reports = () => {
  const [monthlyData, setMonthlyData] = useState([]);
  const [orderStatus, setOrderStatus] = useState({});
  const [topCustomers, setTopCustomers] = useState([]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const monthly = await api.get("/stats/monthly");
        setMonthlyData(Array.isArray(monthly) ? monthly : []);

        const status = await api.get("/stats/order-status");
        setOrderStatus(status || { pending: 0, accepted: 0, rejected: 0 });

        const customers = await api.get("/stats/top-customers");
        setTopCustomers(Array.isArray(customers) ? customers : []);
      } catch (err) {
        console.error("Error fetching report data:", err);
      }
    };
    fetchReports();
  }, []);

  // Metrics
  const totalRevenue = monthlyData.reduce((sum, d) => sum + (Number(d.revenue) || 0), 0);
  const totalOrders = monthlyData.reduce((sum, d) => sum + (Number(d.orders) || 0), 0);
  const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0;
  const activeCustomers = monthlyData.reduce((sum, d) => sum + (Number(d.activeCustomers) || 0), 0);

  const cardClass = "rounded-xl shadow-sm p-6 border bg-white border-gray-200 text-gray-900";

  // Charts
  const salesChartData = {
    labels: monthlyData.map((d) => `${d.month}/${d.year}`),
    datasets: [
      {
        label: "Revenue (₹)",
        data: monthlyData.map((d) => Number(d.revenue) || 0),
        backgroundColor: "rgba(37, 99, 235, 0.1)",
        borderColor: "rgb(37, 99, 235)",
        borderWidth: 2,
        fill: true,
      },
    ],
  };

  const ordersChartData = {
    labels: monthlyData.map((d) => `${d.month}/${d.year}`),
    datasets: [
      {
        label: "Orders",
        data: monthlyData.map((d) => Number(d.orders) || 0),
        backgroundColor: "rgba(16, 163, 74, 0.8)",
        borderColor: "rgb(16, 163, 74)",
        borderWidth: 1,
      },
    ],
  };

  const orderStatusData = {
    labels: ["Pending", "Accepted", "Rejected"],
    datasets: [
      {
        data: [
          Number(orderStatus.pending) || 0,
          Number(orderStatus.accepted) || 0,
          Number(orderStatus.rejected) || 0,
        ],
        backgroundColor: [
          "rgba(251, 191, 36, 0.8)",
          "rgba(16, 163, 74, 0.8)",
          "rgba(245, 101, 101, 0.8)",
        ],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: false },
    },
    scales: {
      x: { ticks: { color: "#374151" }, grid: { color: "#e5e7eb" } },
      y: { ticks: { color: "#374151" }, grid: { color: "#e5e7eb" } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: { legend: { position: "right", labels: { color: "#374151" } } },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Total Revenue</p>
              <p className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <IndianRupeeIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Total Orders</p>
              <p className="text-2xl font-bold">{totalOrders.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Package className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Avg. Order Value</p>
              <p className="text-2xl font-bold">₹{Math.round(avgOrderValue)}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Active Customers</p>
              <p className="text-2xl font-bold">{activeCustomers}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Revenue & Orders Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={cardClass}>
          <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
          <Line data={salesChartData} options={chartOptions} />
        </div>
        <div className={cardClass}>
          <h3 className="text-lg font-semibold mb-4">Order Volume</h3>
          <Bar data={ordersChartData} options={chartOptions} />
        </div>
      </div>

      {/* Order Status & Top Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={cardClass}>
          <h3 className="text-lg font-semibold mb-4">Order Status Distribution</h3>
          <div className="h-64">
            <Doughnut data={orderStatusData} options={doughnutOptions} />
          </div>
        </div>
        <div className={`${cardClass} lg:col-span-2`}>
          <h3 className="text-lg font-semibold mb-4">Top 5 Customers</h3>
          <div className="divide-y divide-gray-300">
            {topCustomers.map((c, index) => (
              <div key={c._id || index} className="py-4 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-blue-600">#{index + 1}</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold">{c._id || "Guest"}</h4>
                    <p className="text-sm text-gray-500">{c.totalOrders || 0} orders</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">₹{(c.totalSpent || 0).toLocaleString()}</p>
                  <p className="text-sm text-gray-500">Total Spent</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Table */}
      <div className={cardClass}>
        <h3 className="text-lg font-semibold mb-4">Monthly Performance Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-gray-500">Month</th>
                <th className="px-6 py-3 text-left text-gray-500">Revenue</th>
                <th className="px-6 py-3 text-left text-gray-500">Orders</th>
                <th className="px-6 py-3 text-left text-gray-500">Avg. Order Value</th>
                <th className="px-6 py-3 text-left text-gray-500">Growth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {monthlyData.map((data, index) => {
                const prevRevenue = index > 0 ? Number(monthlyData[index - 1].revenue || 0) : Number(data.revenue || 0);
                const growth = ((Number(data.revenue || 0) - prevRevenue) / (prevRevenue || 1) * 100).toFixed(1);
                const avgValue = Math.round(Number(data.revenue || 0) / (Number(data.orders || 1)));

                return (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4">{data.month}/{data.year}</td>
                    <td className="px-6 py-4">₹{Number(data.revenue || 0).toLocaleString()}</td>
                    <td className="px-6 py-4">{Number(data.orders || 0)}</td>
                    <td className="px-6 py-4">₹{avgValue}</td>
                    <td className="px-6 py-4">
                      {index === 0 ? (
                        <span className="text-gray-400">-</span>
                      ) : (
                        <span className={`inline-flex items-center ${parseFloat(growth) >= 0 ? "text-green-600" : "text-red-600"}`}>
                          <TrendingUp className={`w-4 h-4 mr-1 ${parseFloat(growth) >= 0 ? "text-green-500" : "text-red-500 rotate-180"}`} />
                          {growth}%
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
