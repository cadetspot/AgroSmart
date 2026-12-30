
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Toaster } from "react-hot-toast";
import {
  Search,
  MapPin,
  ShoppingBasket,
  RefreshCw,
  Package,
  SlidersHorizontal,
  X,
  ShoppingCart,
} from "lucide-react";

const API = "http://localhost:5000/api";

export default function Marketplace({ onBack }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [county, setCounty] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("mpesa");
  const [transactionReference, setTransactionReference] = useState("");
  const [ordering, setOrdering] = useState(false);

  
  const fetchListings = async () => {
    try {
      setLoading(true);

      const token = sessionStorage.getItem("agrosmart_token");

      const response = await axios.get(`${API}/marketplace`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setListings(response.data.listings || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to load marketplace products."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!selectedProduct) return;

    try {
      setOrdering(true);

      const token = sessionStorage.getItem("agrosmart_token");

      const response = await axios.post(
        `${API}/orders`,
       
      {
        listingId: selectedProduct.listing_id,
        quantity: Number(orderQuantity),
        deliveryAddress,
        paymentMethod,
        transactionReference,
      },

        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(
        `Order ${response.data.order.order_number} placed successfully!`
      );
        setSelectedProduct(null);
        setOrderQuantity(1);
        setDeliveryAddress("");
        setPaymentMethod("mpesa");
        setTransactionReference("");

      await fetchListings();

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to place order."
      );
    } finally {
      setOrdering(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const categories = useMemo(() => {
    return [...new Set(
      listings
        .map((item) => item.category_name)
        .filter(Boolean)
    )].sort();
  }, [listings]);

  const counties = useMemo(() => {
    return [...new Set(
      listings
        .map((item) => item.county)
        .filter(Boolean)
    )].sort();
  }, [listings]);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      const matchesSearch =
        item.product_name?.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase()) ||
        item.seller_name?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "all" || item.category_name === category;

      const matchesCounty =
        county === "all" || item.county === county;

      return matchesSearch && matchesCategory && matchesCounty;
    });
  }, [listings, search, category, county]);

  return (
    
    <div className="max-w-7xl mx-auto">
      {onBack && (
  <button
    onClick={onBack}
    className="mb-5 text-sm font-semibold text-agro-700 hover:text-agro-900"
  >
    ← Back to Farmer Dashboard
  </button>
)}
      <Toaster
  position="top-right"
  reverseOrder={false}
  toastOptions={{
    duration: 4000,
    style: {
      background: "#166534",
      color: "#ffffff",
      borderRadius: "12px",
    },
  }}
/>

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-agro-700 font-semibold text-sm">
            AGROSMART MARKETPLACE
          </p>

          <h1 className="text-3xl font-bold text-gray-900 mt-2">
            Agricultural Marketplace
          </h1>

          <p className="text-gray-500 mt-2">
            Discover quality agricultural products from farmers.
          </p>
        </div>

        <button
          onClick={fetchListings}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-white border border-gray-200 px-5 py-3 rounded-xl hover:bg-gray-50"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-7">
        <div className="flex items-center gap-4">
          <div className="bg-agro-100 text-agro-700 p-4 rounded-xl">
            <ShoppingBasket size={27} />
          </div>

          <div>
            <p className="text-gray-500 text-sm">
              Available product listings
            </p>
            <h2 className="text-2xl font-bold text-gray-900">
              {listings.length}
            </h2>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-7">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={19} className="text-agro-700" />
          <h2 className="font-semibold text-gray-800">
            Find agricultural products
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or sellers..."
              className="w-full border border-gray-200 rounded-xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-agro-500"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={county}
            onChange={(e) => setCounty(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-agro-500"
          >
            <option value="all">All counties</option>
            {counties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* PRODUCT LISTINGS */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold text-gray-900">
          Available Products
        </h2>

        <p className="text-sm text-gray-500">
          {filteredListings.length} results
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center">
          <RefreshCw size={32} className="mx-auto animate-spin text-agro-700" />
          <p className="text-gray-500 mt-4">Loading marketplace...</p>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <Package size={45} className="mx-auto text-gray-300" />

          <h3 className="font-semibold text-gray-800 mt-4">
            No products found
          </h3>

          <p className="text-gray-500 text-sm mt-2">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredListings.map((item) => (
            <div
              key={item.listing_id}
              className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition"
            >
              <div className="h-48 bg-agro-50 flex items-center justify-center overflow-hidden">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <ShoppingBasket size={55} className="text-agro-300" />
                )}
              </div>

              <div className="p-5">
                <div className="flex justify-between items-start gap-3">
                  <h3 className="text-lg font-bold text-gray-900">
                    {item.product_name}
                  </h3>

                  <span className="text-xs bg-agro-100 text-agro-800 px-3 py-1 rounded-full">
                    Active
                  </span>
                </div>

                <p className="text-xs text-agro-700 font-medium mt-2">
                  {item.category_name || "Uncategorized"}
                </p>

                <p className="text-gray-500 text-sm mt-3 line-clamp-2">
                  {item.description || "No product description provided."}
                </p>

                <div className="mt-5 bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500">
                    Price per {item.unit}
                  </p>

                  <p className="text-2xl font-bold text-agro-800">
                    KSh {Number(item.price_per_unit).toLocaleString("en-KE")}
                  </p>

                  <p className="text-sm text-gray-600 mt-2">
                    Available: {Number(item.quantity_available).toLocaleString("en-KE")} {item.unit}
                  </p>
                </div>

                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <MapPin size={16} className="text-agro-700" />
                    {item.county}
                  </p>

                  {item.farm_name && (
                    <p className="text-gray-500">
                      Farm: {item.farm_name}
                    </p>
                  )}

                  <p>
                    Seller: <span className="font-semibold text-gray-800">
                      {item.seller_name}
                    </span>
                  </p>

                  {item.seller_phone && (
                    <p>
                      Phone: {item.seller_phone}
                    </p>
                  )}
                </div>

                <button
                onClick={() => {
                  setSelectedProduct(item);
                  setOrderQuantity(1);
                }}
                className="w-full mt-5 bg-agro-700 hover:bg-agro-800 text-white py-3 rounded-xl font-semibold transition"
              >
                Order Product
              </button>
              </div>
            </div>
          ))}
        </div>
      )}

{selectedProduct && (
  <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
    <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          Place Your Order
        </h2>

        <button
          type="button"
          onClick={() => setSelectedProduct(null)}
          className="text-gray-500 hover:text-red-600"
        >
          <X size={23} />
        </button>
      </div>

      <div className="bg-agro-50 p-4 rounded-xl mb-5">
        <h3 className="font-bold text-lg">
          {selectedProduct.product_name}
        </h3>

        <p className="text-sm text-gray-500 mt-1">
          Seller: {selectedProduct.seller_name}
        </p>

        <p className="text-agro-800 font-bold mt-2">
          KSh {Number(selectedProduct.price_per_unit).toLocaleString("en-KE")}
          {" / "}{selectedProduct.unit}
        </p>

        <p className="text-sm text-gray-600 mt-1">
          Available: {Number(selectedProduct.quantity_available).toLocaleString("en-KE")} {selectedProduct.unit}
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="space-y-5">

        <div>
          <label className="block text-sm font-semibold mb-2">
            Quantity ({selectedProduct.unit})
          </label>

          <input
            type="number"
            min="0.01"
            step="any"
            max={selectedProduct.quantity_available}
            required
            value={orderQuantity}
            onChange={(e) => setOrderQuantity(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">
            Delivery Address
          </label>

         <div>
  <label className="block text-sm font-semibold mb-2">
    Payment Method
  </label>

  <select
    value={paymentMethod}
    onChange={(e) => setPaymentMethod(e.target.value)}
    required
    className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-agro-500"
  >
    <option value="mpesa">M-Pesa</option>
    <option value="bank">Bank Transfer</option>
    <option value="cash">Cash</option>
  </select>
</div>

<div>
  <label className="block text-sm font-semibold mb-2">
    Transaction Reference (Optional)
  </label>

  <input
    type="text"
    value={transactionReference}
    onChange={(e) => setTransactionReference(e.target.value)}
    placeholder="Enter M-Pesa or bank reference"
    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
  />

  <p className="text-xs text-gray-500 mt-1">
    You can leave this blank if you do not have a reference yet.
  </p>
</div>
        
          <textarea
            required
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            placeholder="Enter your delivery location..."
            rows={3}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
          />
        </div>

        <div className="bg-gray-50 p-4 rounded-xl">
          <p className="text-sm text-gray-500">
            Estimated Order Total
          </p>

          <p className="text-2xl font-bold text-agro-800 mt-1">
            KSh {(
              Number(selectedProduct.price_per_unit) *
              (Number(orderQuantity) || 0)
            ).toLocaleString("en-KE", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </p>
        </div>

        <button
          type="submit"
          disabled={
            ordering ||
            Number(orderQuantity) <= 0 ||
            Number(orderQuantity) > Number(selectedProduct.quantity_available)
          }
          className="w-full bg-agro-700 hover:bg-agro-800 disabled:opacity-50 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
        >
          <ShoppingCart size={19} />
          {ordering ? "Placing Order..." : "Confirm Order"}
        </button>

      </form>
    </div>
  </div>
)}

    </div>
  );
}
