
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  Truck,
  Package,
  Clock,
  CheckCircle,
  MapPin,
  Phone,
  CalendarDays,
  RefreshCw,
  Loader2,
} from "lucide-react";

const API = "http://localhost:5000/api";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  assigned: "bg-blue-100 text-blue-800",
  picked_up: "bg-purple-100 text-purple-800",
  in_transit: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const formatMoney = (amount) =>
  `KSh ${Number(amount || 0).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "Not scheduled";

  return new Date(date).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Nairobi",
  });
};

const formatStatus = (status) =>
  (status || "pending").replaceAll("_", " ");

export default function DeliveryManagement({ onBack }) {
const [deliveries, setDeliveries] = useState([]);
const [loading, setLoading] = useState(true);
const [transporters, setTransporters] = useState([]);
const [selectedTransporters, setSelectedTransporters] = useState({});
const [assigning, setAssigning] = useState(null);
const [confirmedOrders, setConfirmedOrders] = useState([]);
const [pickupLocations, setPickupLocations] = useState({});
const [deliveryLocations, setDeliveryLocations] = useState({});
const [estimatedDates, setEstimatedDates] = useState({});
const [creatingDelivery, setCreatingDelivery] = useState(null);


  const fetchDeliveries = async () => {
    try {
      const token = sessionStorage.getItem("agrosmart_token");

      if (!token) {
        toast.error("Please log in again.");
        return;
      }

      const response = await axios.get(`${API}/deliveries`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDeliveries(response.data.deliveries || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load delivery records."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchConfirmedOrders = async () => {
  try {
    const token = sessionStorage.getItem("agrosmart_token");

    const response = await axios.get(
      `${API}/deliveries/confirmed-orders`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setConfirmedOrders(response.data.orders || []);
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Failed to load confirmed orders."
    );
  }
};

const createDelivery = async (orderId) => {
  const pickupLocation = pickupLocations[orderId]?.trim();
  const order = confirmedOrders.find(
  (item) => Number(item.order_id) === Number(orderId)
);

const deliveryLocation = (
  deliveryLocations[orderId] ??
  order?.delivery_address ??
  ""
).trim();

  if (!pickupLocation || !deliveryLocation) {
    toast.error("Enter both pickup and delivery locations.");
    return;
  }

  try {
    setCreatingDelivery(orderId);

    const token = sessionStorage.getItem("agrosmart_token");

    await axios.post(
      `${API}/deliveries`,
      {
        orderId,
        pickupLocation,
        deliveryLocation,
        estimatedDelivery: estimatedDates[orderId] || null,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.success("Delivery created successfully!");

    await fetchConfirmedOrders();
    await fetchDeliveries();

  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Failed to create delivery."
    );
  } finally {
    setCreatingDelivery(null);
  }
};

 const fetchTransporters = async () => {
  try {
    const token = sessionStorage.getItem("agrosmart_token");

    const response = await axios.get(
      `${API}/deliveries/transporters`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setTransporters(response.data.transporters || []);
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Failed to load available transporters."
    );
  }
};

const assignTransporter = async (deliveryId) => {
  const transporterId = selectedTransporters[deliveryId];

  if (!transporterId) {
    toast.error("Please select a transporter.");
    return;
  }

  try {
    setAssigning(deliveryId);

    const token = sessionStorage.getItem("agrosmart_token");

    await axios.patch(
      `${API}/deliveries/${deliveryId}/assign`,
      {
        transporterId: Number(transporterId),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.success("Transporter assigned successfully!");

    await fetchDeliveries();
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Failed to assign transporter."
    );
  } finally {
    setAssigning(null);
  }
};

useEffect(() => {
  fetchDeliveries();
  fetchConfirmedOrders();
  fetchTransporters();
}, []);

  const counts = useMemo(() => ({
    total: deliveries.length,
    pending: deliveries.filter(
      (d) => d.delivery_status === "pending"
    ).length,
    assigned: deliveries.filter(
      (d) => d.delivery_status === "assigned"
    ).length,
    inTransit: deliveries.filter(
      (d) => d.delivery_status === "in_transit"
    ).length,
    delivered: deliveries.filter(
      (d) => d.delivery_status === "delivered"
    ).length,
  }), [deliveries]);

  const summaryCards = [
    {
      label: "Total Deliveries",
      value: counts.total,
      icon: Package,
      color: "text-green-700",
      background: "bg-green-50",
    },
    {
      label: "Pending",
      value: counts.pending,
      icon: Clock,
      color: "text-yellow-700",
      background: "bg-yellow-50",
    },
    {
      label: "Assigned",
      value: counts.assigned,
      icon: Truck,
      color: "text-blue-700",
      background: "bg-blue-50",
    },
    {
      label: "In Transit",
      value: counts.inTransit,
      icon: MapPin,
      color: "text-purple-700",
      background: "bg-purple-50",
    },
    {
      label: "Delivered",
      value: counts.delivered,
      icon: CheckCircle,
      color: "text-green-700",
      background: "bg-emerald-50",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <Toaster position="top-right" />

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={onBack}
              className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-green-700"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              Delivery Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor deliveries for orders placed on your farm products.
            </p>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              fetchDeliveries();
            }}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {card.label}
                  </span>

                  <div className={`rounded-lg p-2 ${card.background}`}>
                    <Icon size={19} className={card.color} />
                  </div>
                </div>

                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Delivery records */}
        <div className="mb-5 flex items-center justify-between">
          {/* Confirmed Orders Awaiting Delivery */}
<div className="mb-10">
  <div className="mb-5">
    <h2 className="text-lg font-bold text-slate-900">
      Confirmed Orders Awaiting Delivery
    </h2>
    <p className="mt-1 text-sm text-slate-500">
      Create deliveries for orders confirmed by your buyers.
    </p>
  </div>

  {confirmedOrders.length === 0 ? (
    <div className="rounded-xl border border-slate-100 bg-white p-8 text-center">
      <Package size={35} className="mx-auto mb-3 text-slate-300" />
      <p className="font-semibold text-slate-700">
        No confirmed orders awaiting delivery
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Newly confirmed orders will appear here.
      </p>
    </div>
  ) : (
    <div className="space-y-4">
      {confirmedOrders.map((order) => (
        <div
          key={order.order_id}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Order Number</p>
              <h3 className="font-bold text-slate-900">
                {order.order_number}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Buyer: {order.buyer_name}
              </p>
            </div>

            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
              Confirmed
            </span>
          </div>

          <p className="mb-4 text-sm font-semibold text-green-700">
            {formatMoney(order.total_amount)}
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="text"
              placeholder="Enter pickup location"
              value={pickupLocations[order.order_id] || ""}
              onChange={(e) =>
                setPickupLocations((prev) => ({
                  ...prev,
                  [order.order_id]: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />

            <div>
  <label className="mb-1 block text-sm font-semibold text-slate-700">
    Delivery Location
  </label>

  <input
    type="text"
    placeholder="Enter buyer's delivery location"
    value={
      deliveryLocations[order.order_id] ??
      order.delivery_address ??
      ""
    }
    onChange={(e) =>
      setDeliveryLocations((prev) => ({
        ...prev,
        [order.order_id]: e.target.value,
      }))
    }
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
  />
</div>

            <input
              type="datetime-local"
              value={estimatedDates[order.order_id] || ""}
              onChange={(e) =>
                setEstimatedDates((prev) => ({
                  ...prev,
                  [order.order_id]: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            onClick={() => createDelivery(order.order_id)}
            disabled={creatingDelivery === order.order_id}
            className="mt-4 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
          >
            {creatingDelivery === order.order_id
              ? "Creating Delivery..."
              : "Create Delivery"}
          </button>
        </div>
      ))}
    </div>
  )}
</div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Delivery Records
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              All deliveries associated with your orders.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center rounded-xl bg-white py-20">
            <Loader2
              size={35}
              className="animate-spin text-green-700"
            />
          </div>
        ) : deliveries.length === 0 ? (
          <div className="rounded-xl border border-slate-100 bg-white py-16 text-center">
            <Truck
              size={48}
              className="mx-auto mb-4 text-slate-300"
            />

            <h3 className="text-lg font-semibold text-slate-800">
              No deliveries yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Deliveries created for your confirmed orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {deliveries.map((delivery) => (
              <div
                key={delivery.id}
                className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm"
              >
                {/* Delivery header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                  <div>
                    <p className="text-xs text-slate-500">
                      Order Number
                    </p>

                    <h3 className="mt-1 font-bold text-slate-900">
                      {delivery.order_number}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500">
                      Delivery ID: #{delivery.id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      statusStyles[delivery.delivery_status] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {formatStatus(delivery.delivery_status)}
                  </span>
                </div>

                <div className="grid gap-6 p-5 md:grid-cols-2">

                  {/* Buyer details */}
                  <div>
                    <h4 className="mb-3 font-semibold text-slate-800">
                      Buyer Information
                    </h4>

                    <p className="font-medium text-slate-900">
                      {delivery.buyer_name || "Not available"}
                    </p>

                    {delivery.buyer_phone && (
                      <a
                        href={`tel:${delivery.buyer_phone}`}
                        className="mt-2 flex items-center gap-2 text-sm text-green-700 hover:underline"
                      >
                        <Phone size={15} />
                        {delivery.buyer_phone}
                      </a>
                    )}

                    <div className="mt-4 rounded-lg bg-slate-50 p-3">
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <MapPin size={16} />
                        Pickup Location
                      </p>

                      <p className="text-sm text-slate-600">
                        {delivery.pickup_location || "Not specified"}
                      </p>
                    </div>

                    <div className="mt-3 rounded-lg bg-slate-50 p-3">
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <MapPin size={16} />
                        Delivery Destination
                      </p>

                      <p className="text-sm text-slate-600">
                        {delivery.delivery_location || "Not specified"}
                      </p>
                    </div>
                  </div>

                  {/* Delivery details */}
                  <div>
                    <h4 className="mb-3 font-semibold text-slate-800">
                      Delivery Information
                    </h4>

                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-slate-500">
                          Order Value
                        </p>

                        <p className="mt-1 text-xl font-bold text-green-700">
                          {formatMoney(delivery.total_amount)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          Estimated Delivery
                        </p>

                        <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-800">
                          <CalendarDays size={16} />
                          {formatDate(delivery.estimated_delivery)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          Assigned Transporter
                        </p>

                        {delivery.transporter_id ? (
                          <p className="mt-1 text-sm font-semibold text-green-700">
                            Transporter #{delivery.transporter_id}
                          </p>
                        ) : delivery.delivery_status === "pending" ? (
                          <div className="mt-2 space-y-3">
                            <select
                              value={selectedTransporters[delivery.id] || ""}
                              onChange={(e) =>
                                setSelectedTransporters((prev) => ({
                                  ...prev,
                                  [delivery.id]: e.target.value,
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-600"
                            >
                              <option value="">Select transporter</option>

                              {transporters.map((transporter) => (
                                <option
                                  key={transporter.transporter_id}
                                  value={transporter.transporter_id}
                                >
                                  {transporter.full_name} - {transporter.company_name}
                                </option>
                              ))}
                            </select>

                            <button
                              onClick={() => assignTransporter(delivery.id)}
                              disabled={
                                !selectedTransporters[delivery.id] ||
                                assigning === delivery.id
                              }
                              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {assigning === delivery.id
                                ? "Assigning..."
                                : "Assign Transporter"}
                            </button>

                            {transporters.length === 0 && (
                              <p className="text-xs text-orange-600">
                                No active transporters available.
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="mt-1 text-sm text-slate-500">
                            Not assigned
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          Actual Delivery Date
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-800">
                          {delivery.delivered_at
                            ? formatDate(delivery.delivered_at)
                            : "Not delivered yet"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4">
                  <p className="text-xs text-slate-500">
                    Created: {formatDate(delivery.created_at)}
                  </p>

                  <span className="text-xs font-medium capitalize text-slate-600">
                    {formatStatus(delivery.delivery_status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <footer className="py-8 text-center text-xs text-slate-400">
          © 2026 AgroSmart. Smart Agricultural Management System.
        </footer>
      </div>
    </div>
  );
}
