
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Plus,
  Package,
  Sprout,
  Wallet,
  Loader2,
  MapPin,
  ShoppingBag,
  X,
} from "lucide-react";

const API = "http://localhost:5000/api";

const emptyForm = {
  productName: "",
  categoryId: "",
  description: "",
  unit: "kg",
  farmId: "",
  quantityAvailable: "",
  pricePerUnit: "",
  county: "",
  imageUrl: "",
};

export default function ProductManagement({ onBack }) {
  const [categories, setCategories] = useState([]);
  const [farms, setFarms] = useState([]);
  const [listings, setListings] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const token = sessionStorage.getItem("agrosmart_token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const loadData = async () => {
    try {
      setLoading(true);

      const [categoryResponse, farmResponse, listingResponse] =
        await Promise.all([
          axios.get(`${API}/products/categories`, config),
          axios.get(`${API}/farms`, config),
          axios.get(`${API}/products/my-listings`, config),
        ]);

      setCategories(categoryResponse.data.categories || []);
      setFarms(farmResponse.data.farms || []);
      setListings(listingResponse.data.listings || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Could not load product information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.productName.trim() ||
      !form.unit.trim() ||
      !form.county.trim() ||
      !form.quantityAvailable ||
      !form.pricePerUnit
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.post(
        `${API}/products`,
        {
          ...form,
          categoryId: form.categoryId
            ? Number(form.categoryId)
            : null,
          farmId: form.farmId
            ? Number(form.farmId)
            : null,
          quantityAvailable: Number(form.quantityAvailable),
          pricePerUnit: Number(form.pricePerUnit),
        },
        config
      );

      toast.success(response.data.message);

      setForm(emptyForm);
      setShowForm(false);

      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to publish product."
      );
    } finally {
      setSaving(false);
    }
  };

  const totalQuantity = listings.reduce(
    (total, item) =>
      total + Number(item.quantity_available || 0),
    0
  );

  const totalListingValue = listings.reduce(
    (total, item) =>
      total +
      Number(item.quantity_available || 0) *
      Number(item.price_per_unit || 0),
    0
  );

  const formatMoney = (amount) =>
    Number(amount || 0).toLocaleString("en-KE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-9">
      <div className="mx-auto max-w-7xl">

        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-green-700">
              <ShoppingBag size={22} />
              <span className="text-sm font-semibold">
                Marketplace
              </span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Product Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Publish your agricultural products and manage your sales listings.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close Form" : "Add Product"}
          </button>
        </div>

        {/* Summary cards */}
        <div className="mb-7 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Published Listings
              </p>
              <Package className="text-green-700" />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {listings.length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Available Quantity
              </p>
              <Sprout className="text-green-700" />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {formatMoney(totalQuantity)}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Listing Value
              </p>
              <Wallet className="text-amber-600" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              KSh {formatMoney(totalListingValue)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Estimated value, not actual sales revenue
            </p>
          </div>
        </div>

        {/* Product registration form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-2xl border bg-white p-6 shadow-sm md:p-8"
          >
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              Publish a Product
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Product Name *
                </label>
                <input
                  name="productName"
                  value={form.productName}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Fresh Maize"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Product Category
                </label>
                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Select Farm (Optional)
                </label>
                <select
                  name="farmId"
                  value={form.farmId}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="">Choose a farm</option>
                  {farms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.farm_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  County *
                </label>
                <input
                  name="county"
                  value={form.county}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Kirinyaga"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Available Quantity *
                </label>
                <input
                  type="number"
                  name="quantityAvailable"
                  value={form.quantityAvailable}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="e.g. 100"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Measurement Unit *
                </label>
                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="bags">Bags</option>
                  <option value="tonnes">Tonnes</option>
                  <option value="pieces">Pieces</option>
                  <option value="crates">Crates</option>
                  <option value="litres">Litres</option>
                  <option value="sacks">Sacks</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Price per Unit (KSh) *
                </label>
                <input
                  type="number"
                  name="pricePerUnit"
                  value={form.pricePerUnit}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="e.g. 80"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Product Image URL (Optional)
                </label>
                <input
                  type="url"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Product Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Describe your product, quality and other important details..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-end gap-3 border-t pt-5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                {saving && (
                  <Loader2 size={18} className="animate-spin" />
                )}
                {saving ? "Publishing..." : "Publish Product"}
              </button>
            </div>
          </form>
        )}

        {/* Product listings */}
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                My Product Listings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Products you have published for sale.
              </p>
            </div>
            <ShoppingBag className="text-green-700" size={25} />
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
              <Loader2 className="animate-spin" />
              Loading products...
            </div>
          ) : listings.length === 0 ? (
            <div className="py-12 text-center">
              <Package
                className="mx-auto mb-3 text-green-600"
                size={42}
              />
              <h3 className="font-bold text-slate-800">
                No products published yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Select Add Product to publish your first product.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {listings.map((item) => (
                <article
                  key={item.listing_id}
                  className="overflow-hidden rounded-xl border border-slate-100 transition hover:shadow-md"
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      className="h-44 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-44 items-center justify-center bg-green-50">
                      <Package size={55} className="text-green-700" />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">
                          {item.product_name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.category_name || "Uncategorized"}
                        </p>
                      </div>

                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "active"
                          ? "bg-green-50 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {item.status}
                      </span>
                    </div>

                    {item.description && (
                      <p className="mb-4 text-sm text-slate-500">
                        {item.description}
                      </p>
                    )}

                    <div className="space-y-3 border-t pt-4 text-sm">
                      <p className="flex items-center gap-2 text-slate-600">
                        <MapPin size={16} className="text-green-700" />
                        {item.county}
                        {item.farm_name ? ` • ${item.farm_name}` : ""}
                      </p>

                      <p className="text-slate-600">
                        Available: <strong>
                          {formatMoney(item.quantity_available)} {item.unit}
                        </strong>
                      </p>

                      <p className="text-slate-600">
                        Price per {item.unit}: <strong className="text-green-700">
                          KSh {formatMoney(item.price_per_unit)}
                        </strong>
                      </p>

                      <p className="text-slate-600">
                        Total listing value: <strong>
                          KSh {formatMoney(
                            Number(item.quantity_available) *
                            Number(item.price_per_unit)
                          )}
                        </strong>
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
