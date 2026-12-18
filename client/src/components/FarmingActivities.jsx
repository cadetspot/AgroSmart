
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Plus,
  Sprout,
  Loader2,
  Wallet,
  MapPin,
} from "lucide-react";

const API = "http://localhost:5000/api";

const emptyForm = {
  farmId: "",
  farmCropId: "",
  activityType: "Irrigation",
  description: "",
  activityDate: new Date().toISOString().split("T")[0],
  expenseAmount: "0",
};

const activityTypes = [
  "Irrigation",
  "Planting",
  "Weeding",
  "Fertilizing",
  "Spraying",
  "Pruning",
  "Harvesting",
  "Land Preparation",
  "Pest Control",
  "Other",
];

export default function FarmingActivities({ onBack }) {
  const [farms, setFarms] = useState([]);
  const [crops, setCrops] = useState([]);
  const [activities, setActivities] = useState([]);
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

      const [farmResponse, cropResponse, activityResponse] =
        await Promise.all([
          axios.get(`${API}/farms`, config),
          axios.get(`${API}/crops/my-crops`, config),
          axios.get(`${API}/activities`, config),
        ]);

      setFarms(farmResponse.data.farms || []);
      setCrops(cropResponse.data.crops || []);
      setActivities(activityResponse.data.activities || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Could not load farming activities."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "farmId" ? { farmCropId: "" } : {}),
    }));
  };

  const selectedFarmCrops = crops.filter(
    (crop) => String(crop.farm_id) === String(form.farmId)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.farmId || !form.activityType || !form.activityDate) {
      toast.error("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.post(
        `${API}/activities`,
        {
          ...form,
          farmId: Number(form.farmId),
          farmCropId: form.farmCropId
            ? Number(form.farmCropId)
            : null,
          expenseAmount: Number(form.expenseAmount || 0),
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
        "Failed to record activity."
      );
    } finally {
      setSaving(false);
    }
  };

  const totalExpenses = activities.reduce(
    (total, activity) =>
      total + Number(activity.expense_amount || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString();
  };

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

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-green-700">
              <ClipboardList size={22} />
              <span className="text-sm font-semibold">
                Farm Management
              </span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Farming Activities
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Record farm operations and monitor your farming expenses.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus size={18} />
            Record Activity
          </button>
        </div>

        {/* Summary cards */}
        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Total Activities
              </p>
              <ClipboardList className="text-green-700" />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {activities.length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Total Expenses
              </p>
              <Wallet className="text-amber-600" />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              KSh {totalExpenses.toLocaleString("en-KE")}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Registered Farms
              </p>
              <Sprout className="text-green-700" />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {farms.length}
            </p>
          </div>
        </div>

        {/* Activity form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-2xl border bg-white p-6 shadow-sm md:p-8"
          >
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              Record a Farming Activity
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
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
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Related Crop (Optional)
                </label>
                <select
                  name="farmCropId"
                  value={form.farmCropId}
                  onChange={handleChange}
                  disabled={!form.farmId}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600 disabled:bg-slate-100"
                >
                  <option value="">No specific crop</option>
                  {selectedFarmCrops.map((crop) => (
                    <option key={crop.id} value={crop.id}>
                      {crop.crop_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Activity Type *
                </label>
                <select
                  name="activityType"
                  value={form.activityType}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  {activityTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Activity Date *
                </label>
                <input
                  type="date"
                  name="activityDate"
                  value={form.activityDate}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Expense Amount (KSh)
                </label>
                <input
                  type="number"
                  name="expenseAmount"
                  min="0"
                  step="0.01"
                  value={form.expenseAmount}
                  onChange={handleChange}
                  placeholder="e.g. 1500"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe the work carried out..."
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
                disabled={saving || farms.length === 0}
                className="flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                {saving && (
                  <Loader2 size={18} className="animate-spin" />
                )}
                {saving ? "Saving..." : "Save Activity"}
              </button>
            </div>

            {farms.length === 0 && (
              <p className="mt-4 text-sm text-red-600">
                Register a farm before recording activities.
              </p>
            )}
          </form>
        )}

        {/* Activity history */}
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Activity History
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your recorded farm operations.
              </p>
            </div>
            <CalendarDays className="text-green-700" size={25} />
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
              <Loader2 className="animate-spin" />
              Loading activities...
            </div>
          ) : activities.length === 0 ? (
            <div className="py-12 text-center">
              <ClipboardList
                className="mx-auto mb-3 text-green-600"
                size={42}
              />
              <h3 className="font-bold text-slate-800">
                No activities recorded yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Select Record Activity to add your first farm operation.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <article
                  key={activity.id}
                  className="rounded-xl border border-slate-100 p-5 transition hover:shadow-md"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {activity.activity_type}
                      </h3>

                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                        <MapPin size={16} className="text-green-700" />
                        {activity.farm_name}
                        {activity.crop_name
                          ? ` • ${activity.crop_name}`
                          : ""}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                        <CalendarDays size={16} className="text-green-700" />
                        {formatDate(activity.activity_date)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-amber-50 px-4 py-3">
                      <p className="text-xs text-amber-700">
                        Expense
                      </p>
                      <p className="font-bold text-amber-800">
                        KSh {Number(
                          activity.expense_amount || 0
                        ).toLocaleString("en-KE")}
                      </p>
                    </div>
                  </div>

                  {activity.description && (
                    <p className="mt-4 border-t pt-4 text-sm text-slate-600">
                      {activity.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
