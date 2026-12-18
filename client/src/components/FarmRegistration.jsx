
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Sprout, ArrowLeft, Save } from "lucide-react";

export default function FarmRegistration({ onBack, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    farmName: "",
    county: "",
    subCounty: "",
    ward: "",
    locationDescription: "",
    sizeAcres: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = sessionStorage.getItem("agrosmart_token");

    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/farms",
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(response.data.message);
      onSuccess?.(response.data.farm);
      onBack?.();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Farm registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-10">
      <div className="mx-auto max-w-3xl">

        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-green-700"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="mb-7">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
            <Sprout size={30} />
          </div>

          <h1 className="text-3xl font-bold text-slate-900">
            Register Your Farm
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Add your farm details to AgroSmart.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border bg-white p-6 shadow-sm md:p-8"
        >
          <div>
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Farm Information
            </h2>

            <label className="mb-2 block text-sm font-medium">
              Farm Name *
            </label>

            <input
              name="farmName"
              value={form.farmName}
              onChange={handleChange}
              required
              placeholder="e.g. Green Valley Farm"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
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
              <label className="mb-2 block text-sm font-medium">
                Sub-County
              </label>

              <input
                name="subCounty"
                value={form.subCounty}
                onChange={handleChange}
                placeholder="e.g. Mwea"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Ward
              </label>

              <input
                name="ward"
                value={form.ward}
                onChange={handleChange}
                placeholder="Enter ward"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Farm Size (Acres) *
              </label>

              <input
                type="number"
                name="sizeAcres"
                value={form.sizeAcres}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
                placeholder="e.g. 5"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Additional Location Details
            </label>

            <textarea
              name="locationDescription"
              value={form.locationDescription}
              onChange={handleChange}
              rows="3"
              placeholder="Describe where your farm is located..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div className="flex justify-end border-t pt-5">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
            >
              <Save size={18} />
              {loading ? "Registering..." : "Register Farm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
