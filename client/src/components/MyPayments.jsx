
import { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  CreditCard,
  Wallet,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Receipt,
} from "lucide-react";

const API = "http://localhost:5000/api";

export default function MyPayments({ onBack }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("mpesa");
  const [transactionReference, setTransactionReference] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);

  const fetchPayments = async () => {
    try {
      const token = sessionStorage.getItem("agrosmart_token");

      const response = await axios.get(`${API}/payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPayments(response.data.payments || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load payment history."
      );
    } finally {
      setLoading(false);
    }
  };

  const recordPayment = async () => {
  if (!selectedOrder) {
    toast.error("Please select an order.");
    return;
  }

  try {
    setSavingPayment(true);

    const token = sessionStorage.getItem("agrosmart_token");

    await axios.post(
      `${API}/payments`,
      {
        orderId: selectedOrder,
        paymentMethod,
        transactionReference,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.success("Payment recorded successfully!");

    setSelectedOrder(null);
    setTransactionReference("");

    await fetchPayments();

  } catch (error) {
    toast.error(
      error.response?.data?.message ||
      "Failed to record payment."
    );
  } finally {
    setSavingPayment(false);
  }
};

  useEffect(() => {
    fetchPayments();
  }, []);

  const money = (amount) =>
    `KSh ${Number(amount || 0).toLocaleString("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const filteredPayments =
    filter === "All"
      ? payments
      : payments.filter(
          (payment) => payment.status?.toLowerCase() === filter.toLowerCase()
        );

  const totalPaid = payments
    .filter((payment) => payment.status === "completed")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const pendingCount = payments.filter(
    (payment) => payment.status === "pending"
  ).length;

  const unpaidCount = payments.filter(
    (payment) => payment.status === "unpaid"
  ).length;

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "unpaid":
        return "bg-gray-100 text-gray-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return <CheckCircle size={15} />;
      case "failed":
        return <XCircle size={15} />;
      default:
        return <Clock size={15} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-5 md:p-8">
      <Toaster position="top-right" />

      <div className="mx-auto max-w-7xl">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Payments</h1>
            <p className="mt-1 text-sm text-gray-500">
              View and track payments for all your orders.
            </p>
          </div>

          <button
            onClick={fetchPayments}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Orders</p>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {payments.length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Paid</p>
            <h2 className="mt-3 text-2xl font-bold text-green-700">
              {money(totalPaid)}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Pending Payments</p>
            <h2 className="mt-3 text-2xl font-bold text-yellow-600">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Unpaid Orders</p>
            <h2 className="mt-3 text-2xl font-bold text-gray-700">
              {unpaidCount}
            </h2>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <h2 className="font-semibold text-gray-900">Order Payment History</h2>

            <div className="flex flex-wrap gap-2">
              {["All", "unpaid", "pending", "completed", "failed"].map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium capitalize ${
                      filter === status
                        ? "bg-green-700 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {status}
                  </button>
                )
              )}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Loading orders...
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt size={40} className="mx-auto mb-3 text-gray-300" />
              <h3 className="font-semibold text-gray-700">No orders found</h3>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredPayments.map((payment) => (
                <div
                  key={payment.order_id}
                  className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-green-50 p-3">
                      <CreditCard size={21} className="text-green-700" />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {payment.order_number}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {payment.payment_method
                          ? payment.payment_method.toUpperCase()
                          : "No payment recorded"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Reference: {payment.transaction_reference || "N/A"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Order date:{" "}
                        {new Date(payment.order_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 md:justify-end">
                    <p className="font-bold text-gray-900">
                      {money(payment.amount)}
                    </p>

                    <span
                      className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(payment.status)}`}
                    >
                      {getStatusIcon(payment.status)}
                      {payment.status}
                    </span>
                    {payment.status === "unpaid" && (
                  <button
                    onClick={() => {
                      setSelectedOrder(payment.order_id);
                      setPaymentMethod("mpesa");
                      setTransactionReference("");
                    }}
                    className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    Make Payment
                  </button>
                )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
       {selectedOrder && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

      <h2 className="mb-2 text-xl font-bold text-gray-900">
        Make Payment
      </h2>

      <p className="mb-5 text-sm text-gray-500">
        Select how you want to pay for order #{selectedOrder}.
      </p>

      <label className="mb-2 block text-sm font-semibold text-gray-700">
        Payment Method
      </label>

      <select
        value={paymentMethod}
        onChange={(e) => setPaymentMethod(e.target.value)}
        className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
      >
        <option value="mpesa">M-Pesa</option>
        <option value="bank">Bank</option>
        <option value="cash">Cash</option>
      </select>

      <label className="mb-2 block text-sm font-semibold text-gray-700">
        Transaction Reference (optional)
      </label>

      <input
        type="text"
        value={transactionReference}
        onChange={(e) => setTransactionReference(e.target.value)}
        placeholder="Enter transaction reference"
        className="mb-5 w-full rounded-lg border border-gray-300 px-3 py-2"
      />

      <div className="flex gap-3">
        <button
          onClick={() => setSelectedOrder(null)}
          disabled={savingPayment}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700"
        >
          Cancel
        </button>

        <button
          onClick={recordPayment}
          disabled={savingPayment}
          className="flex-1 rounded-lg bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
        >
          {savingPayment ? "Submitting..." : "Submit Payment"}
        </button>
      </div>

      <p className="mt-4 text-xs text-gray-500">
        This records a payment for confirmation. It does not initiate an actual M-Pesa or bank transfer.
      </p>

    </div>
  </div>
)} 
      </div>
    </div>
  );
}
