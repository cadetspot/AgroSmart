
import { useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import FarmerDashboard from "./components/FarmerDashboard";
import BuyerDashboard from "./components/BuyerDashboard";
import TransporterDashboard from "./components/TransporterDashboard";
import {
  Sprout,
  Eye,
  EyeOff,
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Truck,
  Users,
  ArrowRight,
  Loader2
} from "lucide-react";

const API = "http://localhost:5000/api/auth";

const roles = [
  { value: "farmer", label: "Farmer", icon: Sprout },
  { value: "buyer", label: "Buyer", icon: ShoppingBasket },
  { value: "supplier", label: "Supplier", icon: Users },
  { value: "transporter", label: "Transporter", icon: Truck },
  { value: "expert", label: "Agricultural Expert", icon: Leaf },
];

export default function App() {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "farmer",
    businessName: "",
    organizationName: "",
    vehicleType: "",
    companyName: "",
    registrationNumber: ""
});

  const isRegister = mode === "register";

  const updateForm = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegister) {
        await axios.post(`${API}/register`, form);

        toast.success("Account created successfully!");

        setMode("login");

        setForm({
          ...form,
          password: ""
        });

      } else {
        const response = await axios.post(`${API}/login`, {
          email: form.email,
          password: form.password
        });

        sessionStorage.setItem("agrosmart_token", response.data.token);

        setUser(response.data.user);

        toast.success("Welcome to AgroSmart!");
      }

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Something went wrong. Check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    sessionStorage.removeItem("agrosmart_token");
    setUser(null);
    setMode("login");
    setForm({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      role: "farmer",
      businessName: "",
      organizationName: "",
      vehicleType: ""
    });
    toast.success("Logged out successfully.");
  };

 if (user) {
  const userRoles = Array.isArray(user.roles) ? user.roles : [];

  if (userRoles.includes("farmer")) {
    return (
      <FarmerDashboard
        user={user}
        onLogout={logout}
      />
    );
  }

  if (userRoles.includes("buyer")) {
    return (
      <BuyerDashboard
        user={user}
        onLogout={logout}
      />
    );
  }

  if (userRoles.includes("transporter")) {
  return (
    <TransporterDashboard
      user={user}
      onLogout={logout}
    />
  );
}

  return (
    <div className="min-h-screen flex items-center justify-center bg-agro-50 p-5">
      <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full">
        <Sprout size={40} className="mx-auto text-agro-700" />

        <h2 className="text-2xl font-bold mt-4">
          Welcome, {user.fullName}!
        </h2>

        <p className="text-gray-500 mt-2">
          Your dashboard for this account type is coming soon.
        </p>

        <button
          onClick={logout}
          className="mt-6 bg-agro-700 text-white px-6 py-3 rounded-xl"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Toaster position="top-right" />

      {/* LEFT BRANDING SECTION */}
      <div className="hidden lg:flex lg:w-1/2 bg-agro-900 relative overflow-hidden flex-col justify-between p-12 text-white">

        <div className="absolute -top-24 -right-24 w-96 h-96 bg-agro-700 rounded-full opacity-30 blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-80 h-80 bg-green-400 rounded-full opacity-10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-white/15 p-3 rounded-xl">
            <Sprout size={30} />
          </div>
          <span className="text-2xl font-bold">AgroSmart</span>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-sm mb-6">
            <Leaf size={16} />
            Growing a smarter agricultural future
          </div>

          <h1 className="text-5xl font-bold leading-tight">
            Empowering
            <span className="text-green-300"> Farmers.</span>
            <br />
            Connecting
            <span className="text-green-300"> Markets.</span>
          </h1>

          <p className="text-green-100/80 text-lg mt-6 leading-8">
            A unified agricultural platform connecting farmers,
            buyers, suppliers and transporters across Kenya.
          </p>

          <div className="grid grid-cols-2 gap-4 mt-10">
            {[
              ["Farm Management", "Manage your agricultural activities"],
              ["Marketplace", "Connect with potential buyers"],
              ["Smart Analytics", "Monitor your farm performance"],
              ["Secure Payments", "Simplify agricultural transactions"]
            ].map(([title, description]) => (
              <div key={title} className="bg-white/10 border border-white/10 rounded-xl p-4">
                <ShieldCheck size={21} className="text-green-300 mb-3" />
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-green-100/70 mt-1">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-green-100/60 text-sm">
          © 2026 AgroSmart. Smart agriculture for a better future.
        </p>
      </div>

      {/* RIGHT AUTHENTICATION SECTION */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-5 sm:p-10">

        <div className="w-full max-w-md">

          <div className="lg:hidden flex items-center gap-2 mb-10">
            <Sprout className="text-agro-700" size={32} />
            <span className="text-2xl font-bold text-agro-900">
              AgroSmart
            </span>
          </div>

          <div className="mb-8">
            <p className="text-agro-700 font-semibold text-sm">
              {isRegister ? "JOIN OUR COMMUNITY" : "WELCOME BACK"}
            </p>

            <h2 className="text-3xl font-bold text-gray-900 mt-2">
              {isRegister ? "Create your account" : "Sign in to AgroSmart"}
            </h2>

            <p className="text-gray-500 mt-2">
              {isRegister
                ? "Create an account and become part of smarter agriculture."
                : "Access your agricultural management platform."}
            </p>
          </div>

          {/* MODE SWITCH */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-7">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold ${
                !isRegister
                  ? "bg-white shadow text-agro-800"
                  : "text-gray-500"
              }`}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold ${
                isRegister
                  ? "bg-white shadow text-agro-800"
                  : "text-gray-500"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {isRegister && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Full name
                  </label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={updateForm}
                    required
                    placeholder="Enter your full name"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Phone number
                  </label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={updateForm}
                    required
                    placeholder="07XXXXXXXX"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Account type
                  </label>

                  <select
                    name="role"
                    value={form.role}
                    onChange={updateForm}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-agro-500"
                  >
                    {roles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>

                {form.role === "supplier" && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Business name
                    </label>
                    <input
                      name="businessName"
                      value={form.businessName}
                      onChange={updateForm}
                      required
                      placeholder="Enter business name"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
                    />
                  </div>
                )}

                {form.role === "buyer" && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Organization name (optional)
                    </label>
                    <input
                      name="organizationName"
                      value={form.organizationName}
                      onChange={updateForm}
                      placeholder="Enter organization name"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
                    />
                  </div>
                )}

            {form.role === "transporter" && (
  <>
    <div>
      <label className="block text-sm font-medium mb-2">
        Company Name
      </label>
      <input
        name="companyName"
        value={form.companyName}
        onChange={updateForm}
        required
        placeholder="Enter transport company name"
        className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium mb-2">
        Vehicle Type
      </label>
      <input
        name="vehicleType"
        value={form.vehicleType}
        onChange={updateForm}
        required
        placeholder="e.g. Pickup, Truck, Lorry"
        className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium mb-2">
        Vehicle Registration Number
      </label>
      <input
        name="registrationNumber"
        value={form.registrationNumber}
        onChange={updateForm}
        required
        placeholder="e.g. KDA 123A"
        className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
      />
    </div>
  </>
)}
              </>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                Email address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={updateForm}
                required
                placeholder="example@email.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-agro-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={updateForm}
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-agro-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-agro-700 hover:bg-agro-800 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition mt-6"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {isRegister ? "Create account" : "Sign in"}
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-8">
            By continuing, you agree to use AgroSmart responsibly.
          </p>

        </div>
      </div>
    </div>
  );
}


