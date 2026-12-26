
import { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  ClipboardList,
  CheckCircle,
  XCircle,
  RefreshCw,
  CalendarDays,
  Loader2,
} from "lucide-react";

const API = "http://localhost:5000/api";

const statuses = ["confirmed", "completed", "cancelled"];

const styles = {
  confirmed: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function FarmerOrders({ onBack }) {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const token = sessionStorage.getItem("agrosmart_token");

      const response = await axios.get(`${API}/seller/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setOrders(
        (response.data.orders || []).filter((order) =>
          statuses.includes(order.status)
        )
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders =
    filter === "All"
      ? orders
      : orders.filter((order) => order.status === filter);

  const money = (amount) =>
    `KSh ${Number(amount || 0).toLocaleString("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="min-h-screen bg-gray-50 p-5 md:p-8">
      <Toaster position="top-right" />

      <div className="mx-auto max-w-7xl">
        <button
          onClick={onBack}
          className="mb-5 flex items-center gap-2 text-sm font-semibold text-green-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Orders
            </h1>
            <p className="mt-2 text-gray-500">
              View confirmed, completed and cancelled customer orders.
            </p>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              fetchOrders();
            }}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold hover:bg-gray-100"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
          {[
            {
              label: "Confirmed",
              value: orders.filter((o) => o.status === "confirmed").length,
              icon: ClipboardList,
              color: "text-blue-600",
            },
            {
              label: "Completed",
              value: orders.filter((o) => o.status === "completed").length,
              icon: CheckCircle,
              color: "text-green-600",
            },
            {
              label: "Cancelled",
              value: orders.filter((o) => o.status === "cancelled").length,
              icon: XCircle,
              color: "text-red-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <Icon size={21} className={item.color} />
                </div>
                <p className="mt-3 text-2xl font-bold">{item.value}</p>
              </div>
            );
          })}
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {["All", ...statuses].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                filter === status
                  ? "bg-green-700 text-white"
                  : "border bg-white text-gray-600"
              }`}
            >
              {status === "All" ? "All Orders" : status}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-green-600" size={32} />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <ClipboardList
              size={42}
              className="mx-auto mb-3 text-gray-300"
            />
            <h2 className="font-bold text-gray-800">No orders found</h2>
            <p className="mt-2 text-sm text-gray-500">
              Orders with this status will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                  <div>
                    <p className="text-xs text-gray-500">Order Number</p>
                    <h3 className="font-bold">{order.order_number}</h3>
                    <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                      <CalendarDays size={14} />
                      {new Date(order.created_at).toLocaleString("en-KE")}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${styles[order.status]}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="mt-4 grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-gray-500">Buyer</p>
                    <p className="font-semibold">{order.buyer_name}</p>
                    <p className="mt-2 text-sm text-gray-600">
                      Phone: {order.buyer_phone || "Not provided"}
                    </p>
                    <p className="mt-2 text-sm text-gray-600">
                      Delivery: {order.delivery_address}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-semibold">Products</p>
                    {(order.items || []).map((item) => (
                      <div
                        key={item.order_item_id}
                        className="mb-2 flex justify-between gap-3 rounded-lg bg-gray-50 p-3 text-sm"
                      >
                        <span>
                          {item.product_name} — {item.quantity} {item.unit}
                        </span>
                        <span className="font-semibold">
                          {money(item.subtotal)}
                        </span>
                      </div>
                    ))}

                    <div className="mt-3 flex justify-between border-t pt-3 font-bold">
                      <span>Total</span>
                      <span className="text-green-700">
                        {money(order.total_amount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
