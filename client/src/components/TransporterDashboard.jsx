
import { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

import {
  Truck,
  Package,
  MapPin,
  Clock,
  LogOut,
  RefreshCw,
  CheckCircle,
  Calendar,
  Phone,
  User,
  ArrowRight
} from "lucide-react";

const API = "http://localhost:5000/api/transporter";

export default function TransporterDashboard({ user, onLogout }) {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const token = sessionStorage.getItem("agrosmart_token");

  const fetchDeliveries = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API}/deliveries`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setDeliveries(response.data.deliveries || []);

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to load assigned deliveries."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const updateStatus = async (delivery) => {
    const nextStatus = {
      assigned: "picked_up",
      picked_up: "in_transit",
      in_transit: "delivered"
    };

    const status = nextStatus[delivery.delivery_status];

    if (!status) return;

    try {
      setUpdating(delivery.delivery_id);

      await axios.patch(
        `${API}/deliveries/${delivery.delivery_id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast.success("Delivery status updated successfully!");

      await fetchDeliveries();

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to update delivery status."
      );
    } finally {
      setUpdating(null);
    }
  };

  const getNextAction = (status) => {
    const actions = {
      assigned: "Confirm Pickup",
      picked_up: "Start Transit",
      in_transit: "Mark as Delivered"
    };

    return actions[status] || null;
  };

  const getStatusStyle = (status) => {
    const styles = {
      assigned: "bg-blue-100 text-blue-700",
      picked_up: "bg-purple-100 text-purple-700",
      in_transit: "bg-orange-100 text-orange-700",
      delivered: "bg-green-100 text-green-700"
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const totalDeliveries = deliveries.length;
  const pendingDeliveries = deliveries.filter(
    d => d.delivery_status === "assigned"
  ).length;
  const transitDeliveries = deliveries.filter(
    d => ["picked_up", "in_transit"].includes(d.delivery_status)
  ).length;
  const completedDeliveries = deliveries.filter(
    d => d.delivery_status === "delivered"
  ).length;

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Nairobi"
    });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Toaster position="top-right" />

      {/* HEADER */}
      <header className="bg-green-900 text-white px-5 md:px-8 py-5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Truck size={30} />
          <h1 className="text-xl md:text-2xl font-bold">
            AgroSmart Transporter
          </h1>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-5 md:p-8">

        {/* WELCOME */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Welcome, {user.fullName}!
            </h2>

            <p className="text-gray-500 mt-2">
              Manage your assigned agricultural deliveries.
            </p>
          </div>

          <button
            onClick={fetchDeliveries}
            disabled={loading}
            className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2.5 rounded-lg disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <Package className="text-blue-600" size={28} />
            <p className="text-gray-500 mt-3 text-sm">
              Total Deliveries
            </p>
            <h3 className="text-3xl font-bold mt-1">
              {totalDeliveries}
            </h3>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <Clock className="text-orange-600" size={28} />
            <p className="text-gray-500 mt-3 text-sm">
              Awaiting Pickup
            </p>
            <h3 className="text-3xl font-bold mt-1">
              {pendingDeliveries}
            </h3>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <Truck className="text-purple-600" size={28} />
            <p className="text-gray-500 mt-3 text-sm">
              In Progress
            </p>
            <h3 className="text-3xl font-bold mt-1">
              {transitDeliveries}
            </h3>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <CheckCircle className="text-green-600" size={28} />
            <p className="text-gray-500 mt-3 text-sm">
              Delivered
            </p>
            <h3 className="text-3xl font-bold mt-1">
              {completedDeliveries}
            </h3>
          </div>

        </div>

        {/* DELIVERIES */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-800 mb-5">
            My Assigned Deliveries
          </h2>

          {loading ? (
            <div className="bg-white p-10 rounded-xl text-center text-gray-500">
              Loading assigned deliveries...
            </div>
          ) : deliveries.length === 0 ? (
            <div className="bg-white p-12 rounded-xl text-center">
              <Package size={45} className="mx-auto text-gray-300" />

              <h3 className="text-lg font-semibold mt-4">
                No Assigned Deliveries
              </h3>

              <p className="text-gray-500 mt-2">
                Deliveries assigned by farmers will appear here.
              </p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">

              {deliveries.map((delivery) => (
                <div
                  key={delivery.delivery_id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                >

                  <div className="p-5 border-b flex justify-between items-center gap-3">
                    <div>
                      <p className="text-sm text-gray-500">
                        Order Number
                      </p>

                      <h3 className="font-bold text-gray-800">
                        {delivery.order_number}
                      </h3>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getStatusStyle(delivery.delivery_status)}`}>
                      {delivery.delivery_status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="p-5 space-y-4">

                    <div>
                      <p className="text-sm text-gray-500 flex items-center gap-2">
                        <User size={16} />
                        Buyer
                      </p>

                      <p className="font-semibold mt-1">
                        {delivery.buyer_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 flex items-center gap-2">
                        <Phone size={16} />
                        Buyer Phone
                      </p>

                      <p className="font-medium mt-1">
                        {delivery.buyer_phone || "Not provided"}
                      </p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg space-y-4">

                      <div className="flex gap-3">
                        <MapPin className="text-green-700 shrink-0" size={20} />

                        <div>
                          <p className="text-xs text-gray-500">
                            PICKUP LOCATION
                          </p>

                          <p className="font-medium text-sm">
                            {delivery.pickup_location}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <MapPin className="text-red-600 shrink-0" size={20} />

                        <div>
                          <p className="text-xs text-gray-500">
                            DELIVERY LOCATION
                          </p>

                          <p className="font-medium text-sm">
                            {delivery.delivery_location}
                          </p>
                        </div>
                      </div>

                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 flex items-center gap-2">
                        <Calendar size={16} />
                        Estimated Delivery
                      </span>

                      <span className="font-semibold">
                        {formatDate(delivery.estimated_delivery)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500">
                        Order Value
                      </span>

                      <span className="font-bold text-green-700">
                        KSh {Number(delivery.total_amount).toLocaleString("en-KE")}
                      </span>
                    </div>

                    {getNextAction(delivery.delivery_status) ? (
                      <button
                        onClick={() => updateStatus(delivery)}
                        disabled={updating === delivery.delivery_id}
                        className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white font-semibold py-3 rounded-lg flex justify-center items-center gap-2"
                      >
                        {updating === delivery.delivery_id
                          ? "Updating..."
                          : getNextAction(delivery.delivery_status)}

                        <ArrowRight size={18} />
                      </button>
                    ) : (
                      <div className="bg-green-50 text-green-700 p-3 rounded-lg text-center font-semibold flex justify-center items-center gap-2">
                        <CheckCircle size={18} />
                        Delivery Completed
                      </div>
                    )}

                  </div>
                </div>
              ))}

            </div>
          )}
        </div>

      </main>
    </div>
  );
}
