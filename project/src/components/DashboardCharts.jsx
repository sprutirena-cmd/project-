import { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import api from "../api/api";

const DashboardCharts = () => {
  const [hourlyOrders, setHourlyOrders] = useState(Array(24).fill(0));

  const fetchStats = async () => {
    try {
      const res = await api.get("/stats/hourly");
      if (res?.data && Array.isArray(res.data) && res.data.length === 24) {
        setHourlyOrders(res.data);
      } else {
        setHourlyOrders(Array(24).fill(0));
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
      setHourlyOrders(Array(24).fill(0));
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const labels = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, "0")}:00`);

  const ordersData = {
    labels,
    datasets: [
      {
        label: "Orders",
        data: hourlyOrders,
        backgroundColor: "#10A34A",
      },
    ],
  };

  const revenueData = {
    labels,
    datasets: [
      {
        label: "Revenue (₹)",
        data: hourlyOrders.map((count) => count * 100), // Example conversion
        borderColor: "#2563EB",
        backgroundColor: "rgba(37, 99, 235, 0.2)",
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-xl shadow">
        <h3 className="font-semibold mb-4">Hourly Orders</h3>
        <Bar data={ordersData} options={chartOptions} />
      </div>
      <div className="bg-white p-6 rounded-xl shadow">
        <h3 className="font-semibold mb-4">Hourly Revenue</h3>
        <Line data={revenueData} options={chartOptions} />
      </div>
    </div>
  );
};

export default DashboardCharts;
