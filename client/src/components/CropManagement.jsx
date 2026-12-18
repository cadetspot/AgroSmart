
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Sprout,
  Plus,
  ArrowLeft,
  CalendarDays,
  MapPin,
  Loader2,
  Leaf,
} from "lucide-react";

const API = "http://localhost:5000/api";

const emptyForm = {
  farmId: "",
  cropId: "",
  plantingDate: "",
  expectedHarvestDate: "",
  quantityPlanted: "",
  unit: "kg",
  status: "planted",
};

export default function CropManagement({ onBack }) {
  const [farms, setFarms] = useState([]);
  const [availableCrops, setAvailableCrops] = useState([]);
  const [myCrops, setMyCrops] = useState([]);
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

      const [farmResponse, cropResponse, myCropResponse] =
        await Promise.all([
          axios.get(`${API}/farms`, config),
          axios.get(`${API}/crops`, config),
          axios.get(`${API}/crops/my-crops`, config),
        ]);

      setFarms(farmResponse.data.farms || []);
      setAvailableCrops(cropResponse.data.crops || []);
      setMyCrops(myCropResponse.data.crops || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load crop information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.farmId || !form.cropId) {
      toast.error("Please select a farm and crop.");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.post(
        `${API}/crops/farm`,
        {
          ...form,
          farmId: Number(form.farmId),
          cropId: Number(form.cropId),
        },
        config
      );

      toast.success(response.data.message);
      setForm(emptyForm);
      setShowForm(false);
      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to add crop."
      );
    } finally {
      setSaving(false);
    }
  };

  const statusStyle = {
    planned: "bg-blue-50 text-blue-700",
    planted: "bg-green-50 text-green-700",
    growing: "bg-emerald-50 text-emerald-700",
    harvested: "bg-amber-50 text-amber-700",
    failed: "bg-red-50 text-red-700",
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-9">
      <div className="mx-auto max-w-7xl">

        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-green-700">
              <Sprout size={22} />
              <span className="text-sm font-semibold">Farm Management</span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Crop Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Register crops and monitor their progress across your farms.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus size={18} />
            Add Crop
          </button>
        </div>

        {/* Summary */}
        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Registered Crops</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {myCrops.length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Growing Crops</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {myCrops.filter((crop) => crop.status === "growing").length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Harvested Crops</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {myCrops.filter((crop) => crop.status === "harvested").length}
            </p>
          </div>
        </div>

        {/* Registration form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-2xl border bg-white p-6 shadow-sm md:p-8"
          >
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              Register a Crop
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Select Farm *
                </label>
                <select
                  name="farmId"
                  value={form.farmId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="">Choose your farm</option>
                  {farms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.farm_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Select Crop *
                </label>
                <select
                  name="cropId"
                  value={form.cropId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="">Choose a crop</option>
                  {availableCrops.map((crop) => (
                    <option key={crop.id} value={crop.id}>
                      {crop.crop_name} ({crop.crop_category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Planting Date
                </label>
                <input
                  type="date"
                  name="plantingDate"
                  value={form.plantingDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Expected Harvest Date
                </label>
                <input
                  type="date"
                  name="expectedHarvestDate"
                  value={form.expectedHarvestDate}
                  onChange={handleChange}
                  min={form.plantingDate || undefined}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Quantity Planted
                </label>
                <input
                  type="number"
                  name="quantityPlanted"
                  min="0"
                  step="0.01"
                  value={form.quantityPlanted}
                  onChange={handleChange}
                  placeholder="e.g. 50"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Measurement Unit
                </label>
                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="bags">Bags</option>
                  <option value="seeds">Seeds</option>
                  <option value="seedlings">Seedlings</option>
                  <option value="acres">Acres</option>
                  <option value="plants">Plants</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Crop Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="planned">Planned</option>
                  <option value="planted">Planted</option>
                  <option value="growing">Growing</option>
                  <option value="harvested">Harvested</option>
                  <option value="failed">Failed</option>
                </select>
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
                disabled={saving || farms.length === 0 || availableCrops.length === 0}
                className="flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                {saving && <Loader2 size={18} className="animate-spin" />}
                {saving ? "Saving..." : "Save Crop"}
              </button>
            </div>

            {farms.length === 0 && (
              <p className="mt-4 text-sm text-red-600">
                Register a farm before adding crops.
              </p>
            )}
          </form>
        )}

        {/* Crop records */}
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                My Registered Crops
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Crops saved in your AgroSmart account.
              </p>
            </div>
            <Leaf className="text-green-700" size={25} />
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
              <Loader2 className="animate-spin" /> Loading crops...
            </div>
          ) : myCrops.length === 0 ? (
            <div className="py-12 text-center">
              <Sprout className="mx-auto mb-3 text-green-600" size={42} />
              <h3 className="font-bold text-slate-800">
                No crops registered yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Select Add Crop to register your first crop.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {myCrops.map((crop) => (
                <article
                  key={crop.id}
                  className="rounded-xl border border-slate-100 p-5 transition hover:shadow-md"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="rounded-xl bg-green-50 p-3 text-green-700">
                      <Sprout size={24} />
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyle[crop.status] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {crop.status}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900">
                    {crop.crop_name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {crop.crop_category}
                  </p>

                  <div className="mt-4 space-y-3 border-t pt-4 text-sm">
                    <p className="flex items-center gap-2 text-slate-600">
                      <MapPin size={16} className="text-green-700" />
                      {crop.farm_name}
                    </p>

                    <p className="flex items-center gap-2 text-slate-600">
                      <CalendarDays size={16} className="text-green-700" />
                      Planted: {crop.planting_date
                        ? new Date(crop.planting_date).toLocaleDateString()
                        : "Not specified"}
                    </p>

                    <p className="text-slate-600">
                      Quantity: {crop.quantity_planted ?? "Not specified"}{" "}
                      {crop.unit || ""}
                    </p>

                    <p className="text-slate-600">
                      Expected harvest: {crop.expected_harvest_date
                        ? new Date(crop.expected_harvest_date).toLocaleDateString()
                        : "Not specified"}
                    </p>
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
