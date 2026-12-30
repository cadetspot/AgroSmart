
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  Package,
  RefreshCw,
  ShoppingBag,
  MapPin,
  CalendarDays,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const API = "http://localhost:5000/api";

const MyOrders = ({ onBack }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const token = sessionStorage.getItem("agrosmart_token");

      const response = await axios.get(`${API}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load your orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-700";

      case "confirmed":
        return "bg-blue-100 text-blue-700";

      case "processing":
        return "bg-purple-100 text-purple-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  };

const getPaymentStatusStyle = (status) => {
  switch (status) {
    case "completed":
      return "bg-green-100 text-green-700";

    case "pending":
      return "bg-yellow-100 text-yellow-700";

    case "failed":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-600";
  }
};

const getPaymentStatusLabel = (status) => {
  switch (status) {
    case "completed":
      return "Paid";
    case "pending":
      return "Pending";
    case "failed":
      return "Failed";
    default:
      return "Unpaid";
  }
};

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return <CheckCircle size={15} />;

      case "processing":
        return <Truck size={15} />;

      case "cancelled":
        return <XCircle size={15} />;

      default:
        return <Clock size={15} />;
    }
  };

  const totalSpent = orders.reduce(
    (total, order) => total + Number(order.total_amount || 0),
    0
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin text-green-600 mx-auto mb-3" size={35} />
          <p className="text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

          <div>
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-500 hover:text-green-700 mb-4"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <h1 className="text-3xl font-bold text-gray-900">
              My Orders
            </h1>

            <p className="text-gray-500 mt-2">
              View and track your agricultural purchases.
            </p>
          </div>

          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 bg-white border border-gray-200 px-5 py-3 rounded-xl text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">Total Orders</p>
                <h2 className="text-3xl font-bold mt-2">{orders.length}</h2>
              </div>
              <div className="bg-green-100 p-3 rounded-xl text-green-700">
                <ShoppingBag size={25} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">Pending Orders</p>
                <h2 className="text-3xl font-bold mt-2">
                  {orders.filter(
                    (order) => order.status?.toLowerCase() === "pending"
                  ).length}
                </h2>
              </div>
              <div className="bg-amber-100 p-3 rounded-xl text-amber-700">
                <Clock size={25} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">Total Order Value</p>
                <h2 className="text-2xl font-bold mt-2">
                  KSh {totalSpent.toLocaleString("en-KE")}
                </h2>
              </div>
              <div className="bg-blue-100 p-3 rounded-xl text-blue-700">
                <Package size={25} />
              </div>
            </div>
          </div>

        </div>

        {/* Orders List */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-5">
            Order History
          </h2>

          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
              <ShoppingBag
                size={50}
                className="mx-auto text-gray-300 mb-4"
              />
              <h3 className="text-lg font-semibold text-gray-800">
                No orders yet
              </h3>
              <p className="text-gray-500 mt-2">
                Your purchases will appear here when you place an order.
              </p>
            </div>
          ) : (
            <div className="space-y-5">

              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                >

                  {/* Order Header */}
                  <div className="p-5 md:p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">

                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider">
                        Order Number
                      </p>

                      <h3 className="font-bold text-gray-900 mt-1">
                        {order.order_number}
                      </h3>

                      <p className="text-sm text-gray-500 mt-2 flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formatDate(order.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-5">

                      <span
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                      >
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>

                      <div className="text-right">
                        <p className="text-xs text-gray-400">Order Total</p>
                        <p className="text-lg font-bold text-green-700">
                          KSh {Number(order.total_amount).toLocaleString("en-KE")}
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="p-5 md:p-6">

                    <h4 className="font-semibold text-gray-800 mb-4">
                      Products Ordered
                    </h4>

                    <div className="space-y-4">

                      {(order.items || []).map((item) => (
                        <div
                          key={item.order_item_id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50 rounded-xl p-4"
                        >

                          <div className="flex items-center gap-3">
                            <div className="bg-green-100 text-green-700 p-3 rounded-xl">
                              <Package size={22} />
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                {item.product_name}
                              </p>

                              <p className="text-sm text-gray-500">
                                Seller: {item.seller_name}
                              </p>
                            </div>
                          </div>

                          <div className="flex justify-between sm:justify-end sm:gap-8 text-sm">

                            <div>
                              <p className="text-gray-400">Quantity</p>
                              <p className="font-semibold">
                                {item.quantity} {item.unit}
                              </p>
                            </div>

                            <div>
                              <p className="text-gray-400">Unit Price</p>
                              <p className="font-semibold">
                                KSh {Number(item.unit_price).toLocaleString("en-KE")}
                              </p>
                            </div>

                            <div>
                              <p className="text-gray-400">Subtotal</p>
                              <p className="font-bold text-green-700">
                                KSh {Number(item.subtotal).toLocaleString("en-KE")}
                              </p>
                            </div>

                          </div>
                        </div>
                      ))}

                    </div>

                    {/* Delivery Address */}
                    <div className="mt-5 pt-5 border-t border-gray-100">
                      <div className="flex items-start gap-3">
                        <MapPin size={19} className="text-green-600 mt-1" />

                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            Delivery Address
                          </p>

                          <p className="text-sm text-gray-500 mt-1">
                            {order.delivery_address || "No delivery address provided"}
                          </p>

                          {/* Payment Details */}
<div className="mt-5 pt-5 border-t border-gray-100">
  <h3 className="text-sm font-semibold text-gray-800 mb-3">
    Payment Details
  </h3>

  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
    <div className="space-y-1">
      <p className="text-sm text-gray-600">
        Method:{" "}
        <span className="font-medium text-gray-800">
          {order.payment_method
            ? order.payment_method.toUpperCase()
            : "Not recorded"}
        </span>
      </p>

      <p className="text-sm text-gray-600">
        Transaction Reference:{" "}
        <span className="font-medium text-gray-800">
          {order.transaction_reference || "N/A"}
        </span>
      </p>
    </div>

    <span
      className={`inline-flex w-fit px-3 py-1 rounded-full text-xs font-semibold ${getPaymentStatusStyle(
        order.payment_status
      )}`}
    >
      {getPaymentStatusLabel(order.payment_status)}
    </span>
  </div>
</div>

                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              ))}

            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default MyOrders;
