
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  RefreshCw,
  MapPin,
  Phone,
  Package,
  CalendarDays,
  Loader2,
} from "lucide-react";

const API = "http://localhost:5000/api";

const filters = [
  "All",
  "pending",
  "confirmed",
  "processing",
  "completed",
  "cancelled",
];

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const formatMoney = (amount) =>
  `KSh ${Number(amount || 0).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) =>
  new Date(date).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function SellerOrders({ onBack }) {
  const [orders, setOrders] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const fetchOrders = async () => {
    try {
      const token = sessionStorage.getItem("agrosmart_token");

      if (!token) {
        toast.error("Please log in again.");
        return;
      }

      const response = await axios.get(`${API}/seller/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load incoming orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingOrderId(orderId);

      const token = sessionStorage.getItem("agrosmart_token");

      const response = await axios.patch(
        `${API}/seller/orders/${orderId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(response.data.message || "Order status updated.");
      await fetchOrders();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update order."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    if (activeFilter === "All") return orders;

    return orders.filter(
      (order) => order.status === activeFilter
    );
  }, [orders, activeFilter]);

  const counts = useMemo(() => ({
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    confirmed: orders.filter((o) => o.status === "confirmed").length,
    processing: orders.filter((o) => o.status === "processing").length,
    completed: orders.filter((o) => o.status === "completed").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  }), [orders]);

  const getActions = (order) => {
    switch (order.status) {
      case "pending":
        return (
          <>
            <button
              onClick={() => updateStatus(order.id, "confirmed")}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              <CheckCircle size={16} />
              Confirm Order
            </button>

            <button
              onClick={() => updateStatus(order.id, "cancelled")}
              className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <XCircle size={16} />
              Reject
            </button>
          </>
        );

      case "confirmed":
        return (
          <>
            <button
              onClick={() => updateStatus(order.id, "processing")}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Truck size={16} />
              Start Processing
            </button>

            <button
              onClick={() => updateStatus(order.id, "cancelled")}
              className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <XCircle size={16} />
              Cancel
            </button>
          </>
        );

      case "processing":
        return (
          <button
            onClick={() => updateStatus(order.id, "completed")}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
          >
            <CheckCircle size={16} />
            Mark Completed
          </button>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <Toaster position="top-right" />

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={onBack}
              className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-700"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
              Incoming Orders
            </h1>

            <p className="mt-1 text-gray-500">
              Manage orders placed for your farm products.
            </p>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              fetchOrders();
            }}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            {
              label: "Total Orders",
              value: counts.total,
              icon: ShoppingBag,
              color: "text-green-600",
            },
            {
              label: "Pending",
              value: counts.pending,
              icon: Clock,
              color: "text-yellow-600",
            },
            {
              label: "Confirmed",
              value: counts.confirmed,
              icon: CheckCircle,
              color: "text-blue-600",
            },
            {
              label: "Processing",
              value: counts.processing,
              icon: Truck,
              color: "text-purple-600",
            },
            {
              label: "Completed",
              value: counts.completed,
              icon: Package,
              color: "text-green-700",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <Icon size={20} className={item.color} />
                </div>

                <p className="mt-3 text-2xl font-bold text-gray-900">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                activeFilter === filter
                  ? "bg-green-700 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {filter === "All" ? "All Orders" : filter}
              {filter === "All" && ` (${counts.total})`}
              {filter !== "All" && ` (${counts[filter]})`}
            </button>
          ))}
        </div>

        {/* Orders */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-green-600" size={36} />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-xl border border-gray-100 bg-white py-16 text-center">
            <ShoppingBag
              size={48}
              className="mx-auto mb-4 text-gray-300"
            />
            <h3 className="text-lg font-semibold text-gray-800">
              No orders found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Orders matching this filter will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"
              >
                {/* Order header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
                  <div>
                    <p className="text-sm text-gray-500">Order Number</p>
                    <h3 className="font-bold text-gray-900">
                      {order.order_number}
                    </h3>

                    <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                      <CalendarDays size={14} />
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      statusStyles[order.status] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="grid gap-6 p-5 lg:grid-cols-2">
                  {/* Buyer information */}
                  <div>
                    <h4 className="mb-3 font-semibold text-gray-800">
                      Buyer Information
                    </h4>

                    <p className="font-medium text-gray-900">
                      {order.buyer_name}
                    </p>

                    {order.buyer_phone && (
                      <a
                        href={`tel:${order.buyer_phone}`}
                        className="mt-2 flex items-center gap-2 text-sm text-green-700 hover:underline"
                      >
                        <Phone size={15} />
                        {order.buyer_phone}
                      </a>
                    )}

                    <div className="mt-4 rounded-lg bg-gray-50 p-3">
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <MapPin size={16} />
                        Delivery Address
                      </p>

                      <p className="text-sm text-gray-600">
                        {order.delivery_address}
                      </p>
                    </div>
                  </div>

                  {/* Products */}
                  <div>
                    <h4 className="mb-3 font-semibold text-gray-800">
                      Ordered Products
                    </h4>

                    <div className="space-y-3">
                      {(order.items || []).map((item) => (
                        <div
                          key={item.order_item_id}
                          className="flex justify-between gap-3 rounded-lg bg-gray-50 p-3"
                        >
                          <div>
                            <p className="font-semibold text-gray-800">
                              {item.product_name}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {item.quantity} {item.unit} ×{" "}
                              {formatMoney(item.unit_price)}
                            </p>
                          </div>

                          <p className="whitespace-nowrap text-sm font-bold text-gray-900">
                            {formatMoney(item.subtotal)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex justify-between border-t border-gray-200 pt-3">
                      <span className="font-semibold text-gray-700">
                        Order Total
                      </span>

                      <span className="text-lg font-bold text-green-700">
                        {formatMoney(order.total_amount)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 bg-gray-50 p-5">
                  {updatingOrderId === order.id ? (
                    <div className="flex items-center gap-2 text-sm text-green-700">
                      <Loader2 size={18} className="animate-spin" />
                      Updating order...
                    </div>
                  ) : (
                    getActions(order)
                  )}

                  {["completed", "cancelled"].includes(order.status) && (
                    <p className="text-sm text-gray-500">
                      This order has been {order.status}.
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
