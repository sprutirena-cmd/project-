import React, { useState, useEffect, useCallback } from "react";
import { Clock, CheckCircle, XCircle, Eye, ClipboardCopy } from "lucide-react";
import api from "../api/api";

const Orders = ({ onDeliveredUpdate }) => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 6;

  // ✅ Update delivered count for today
  const updateDeliveredCount = (ordersList) => {
    if (!ordersList?.length) return onDeliveredUpdate?.(0);
    const today = new Date().toDateString();
    const count = ordersList.filter(
      (o) => o.status === "accepted" && o.createdAt.toDateString() === today
    ).length;
    onDeliveredUpdate?.(count);
  };

  // ✅ Fetch orders
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/orders");
      const formatted = res.map((o) => ({
        ...o,
        createdAt: new Date(o.createdAt),
        updatedAt: new Date(o.updatedAt),
      }));
      setOrders(formatted);
      updateDeliveredCount(formatted);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Failed to fetch orders. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ✅ Update order status
  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/update-status/${orderId}`, { status: newStatus });
      const updatedOrders = orders.map((o) =>
        o._id === orderId ? { ...o, status: newStatus, updatedAt: new Date() } : o
      );
      setOrders(updatedOrders);
      if (selectedOrder?._id === orderId)
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      updateDeliveredCount(updatedOrders);
    } catch (err) {
      console.error("Error updating order status:", err);
      alert("Failed to update order status. Try again.");
    }
  };

  // ✅ Status styling helpers
  const getStatusColor = (status) =>
    ({
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      accepted: "bg-green-100 text-green-800 border-green-200",
      rejected: "bg-red-100 text-red-800 border-red-200",
    }[status] || "bg-gray-100 text-gray-800 border-gray-200");

  const getStatusIcon = (status) =>
    ({
      pending: <Clock className="w-4 h-4" />,
      accepted: <CheckCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
    }[status] || <Clock className="w-4 h-4" />);

  // ✅ Filtering + pagination
  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  const indexOfLast = currentPage * ordersPerPage;
  const indexOfFirst = indexOfLast - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirst, indexOfLast);

  // ✅ Tooltip helper
  const showTempTooltip = (targetEl, text = "Copied!") => {
    if (!targetEl) return;
    const rect = targetEl.getBoundingClientRect();
    const tooltip = document.createElement("div");
    tooltip.textContent = text;
    tooltip.className =
      "fixed z-[9999] bg-green-600 text-white text-xs font-semibold py-1 px-2 rounded-md shadow-md animate-fadeInOut";
    document.body.appendChild(tooltip);
    tooltip.style.top = `${rect.top - 36}px`;
    tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
    setTimeout(() => tooltip.remove(), 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header + Filter */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200">
        <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Orders</h2>
            <p className="text-xs text-gray-500 mt-1">
              Recent orders and quick actions
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
            >
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>

            <button
              onClick={fetchOrders}
              className="px-3 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Orders Content */}
        {loading ? (
          <div className="p-6 text-center text-gray-500">Loading orders...</div>
        ) : error ? (
          <div className="p-6 text-center text-red-500">{error}</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No orders found</div>
        ) : (
          <>
            <div className="divide-y divide-gray-200">
              {currentOrders.map((order) => (
                <div
                  key={order._id}
                  className="p-4 sm:p-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 hover:bg-gray-50 transition"
                >
                  {/* Left: Info */}
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-2">
                        #{order._id.slice(0, 6)}
                      </h3>

                      <button
                        onClick={(e) => {
                          navigator.clipboard.writeText(order._id);
                          showTempTooltip(e.currentTarget, "Copied!");
                        }}
                        className="ml-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-md text-xs text-gray-700 flex items-center gap-1"
                        title="Copy full order id"
                      >
                        <ClipboardCopy className="w-4 h-4" />
                        <span className="hidden sm:inline">Copy</span>
                      </button>
                    </div>

                    <div className="text-sm text-gray-600 mt-1">
                      {order.customerName || "Unknown"} • ₹{order.totalAmount || 0} •{" "}
                      {order.products?.length || 0} items
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      Ordered: {order.createdAt.toLocaleString()}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {getStatusIcon(order.status)}
                      <span className="ml-1 capitalize">{order.status}</span>
                    </span>

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5" />
                    </button>

                    {order.status === "pending" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleStatusUpdate(order._id, "accepted")}
                          className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(order._id, "rejected")}
                          className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* ✅ Pagination Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t">
              <div className="text-sm text-gray-500">
                Page {currentPage} of {totalPages}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    currentPage === 1
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                  }`}
                >
                  Previous
                </button>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    currentPage === totalPages
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 z-50"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-auto shadow-2xl p-4 sm:p-6 border border-gray-200 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 border-b pb-3 gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold text-gray-900">
                  Order #{selectedOrder._id.slice(0, 6)}
                </h2>

                <button
                  onClick={(e) => {
                    navigator.clipboard.writeText(selectedOrder._id);
                    showTempTooltip(e.currentTarget, "Copied!");
                  }}
                  className="flex items-center px-2 py-1 text-sm bg-gray-100 hover:bg-blue-100 border border-gray-200 rounded-md text-gray-700"
                >
                  <ClipboardCopy className="w-4 h-4 mr-2" /> Copy ID
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                    selectedOrder.status
                  )}`}
                >
                  {getStatusIcon(selectedOrder.status)}
                  <span className="ml-1 capitalize">{selectedOrder.status}</span>
                </span>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-500 hover:text-gray-900 text-lg font-bold"
                  aria-label="Close order details"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Customer</div>
                  <div className="font-medium text-gray-800">
                    {selectedOrder.customerName || "Unknown"}
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Ordered At</div>
                  <div className="font-medium text-gray-800">
                    {selectedOrder.createdAt.toLocaleString()}
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Total</div>
                  <div className="font-medium text-gray-800">
                    ₹{selectedOrder.totalAmount || 0}
                  </div>
                </div>
              </div>

              {/* Products Table */}
              <div className="overflow-x-auto rounded-lg border border-gray-100">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="bg-gradient-to-r from-blue-50 to-blue-100 text-gray-700">
                    <tr>
                      <th className="py-3 px-4 text-left font-semibold">
                        Product
                      </th>
                      <th className="py-3 px-4 text-center font-semibold">Qty</th>
                      <th className="py-3 px-4 text-right font-semibold">
                        Price (₹)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.products?.map((item, idx) => (
                      <tr
                        key={idx}
                        className={idx % 2 === 0 ? "bg-white" : "bg-blue-50/30"}
                      >
                        <td className="py-3 px-4">
                          {item.productName || item.productId || "Unknown"}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {item.quantity || 0}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {item.price || "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Address */}
              {selectedOrder.address && (
                <div className="bg-white p-4 rounded-lg border border-gray-100">
                  <div className="text-xs text-gray-500 mb-1">
                    Delivery Address
                  </div>
                  <div className="text-sm text-gray-800">
                    {selectedOrder.address.street},{" "}
                    {selectedOrder.address.city},{" "}
                    {selectedOrder.address.state} -{" "}
                    {selectedOrder.address.pincode}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;




