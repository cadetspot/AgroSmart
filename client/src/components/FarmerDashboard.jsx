
import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import FarmRegistration from "./FarmRegistration";
import CropManagement from "./CropManagement";
import FarmingActivities from "./FarmingActivities";
import ProductManagement from "./ProductManagement";
import SellerOrders from "./SellerOrders";
import FarmerOrders from "./FarmerOrders";
import DeliveryManagement from "./DeliveryManagement";
import Marketplace from "./Marketplace";
import MyPayments from "./MyPayments";
import MyOrders from "./MyOrders";
import {
  LayoutDashboard,
  Sprout,
  Tractor,
  Package,
  ShoppingCart,
  ShoppingBag,
  ClipboardList,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  CloudSun,
  TrendingUp,
  Leaf,
  MapPin,
  ArrowUpRight,
  CalendarDays,
  Plus,
  Truck,
  CreditCard
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Farms", icon: Tractor },
  { name: "Crop Management", icon: Sprout },
  { name: "Marketplace", icon: ShoppingCart },
  { name: "My Orders", icon: ClipboardList },
  { name: "My Products", icon: Package },
  { name: "Orders", icon: ClipboardList },
  { name: "Farming Activities", icon: ClipboardList },
  { name: "Incoming Orders", icon: ShoppingBag },
  { name: "Delivery Management", icon: Truck },
  { name: "My Payments", icon: CreditCard },
];
const stats = [
  { title: "Total Farms", value: "03", change: "Registered farms", icon: Tractor },
  { title: "Active Crops", value: "08", change: "Across your farms", icon: Sprout },
  { title: "Products Listed", value: "12", change: "In the marketplace", icon: Package },
  { title: "Pending Orders", value: "04", change: "Awaiting action", icon: ClipboardList },
];

const crops = [
  { name: "Maize", farm: "Main Farm", progress: 75, status: "Growing", color: "bg-green-600" },
  { name: "Tomatoes", farm: "River Farm", progress: 55, status: "Growing", color: "bg-orange-500" },
  { name: "Beans", farm: "Main Farm", progress: 90, status: "Almost ready", color: "bg-emerald-600" },
];

const activities = [
  { title: "Maize planting recorded", detail: "Main Farm · Crop management", date: "Today", icon: Sprout },
  { title: "Tomato farm updated", detail: "River Farm · Farm management", date: "Yesterday", icon: Tractor },
  { title: "New product listing", detail: "Fresh tomatoes · Marketplace", date: "2 days ago", icon: Package },
];

export default function FarmerDashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [farms, setFarms] = useState([]);
const [farmsLoading, setFarmsLoading] = useState(true);

const fetchFarms = async () => {
  try {
    const token = sessionStorage.getItem("agrosmart_token");

    const response = await axios.get(
      "http://localhost:5000/api/farms",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setFarms(response.data.farms);
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Could not load farms."
    );
  } finally {
    setFarmsLoading(false);
  }
};

useEffect(() => {
  fetchFarms();
}, []);

 if (activePage === "Register Farm") {
  return (
    <FarmRegistration
      onBack={() => setActivePage("Dashboard")}
      onSuccess={() => {
        fetchFarms();
        setActivePage("Dashboard");
      }}
    />
  );
}

if (activePage === "My Products") {
  return (
    <ProductManagement
    onBack={()  => setActivePage("Dashboard")}
    />
  );
}

if (activePage === "Marketplace") {
  return (
    <Marketplace
      onBack={() => setActivePage("Dashboard")}
    />
  );
}

if (activePage === "My Orders") {
  return (
    <MyOrders
      onBack={() => setActivePage("Dashboard")}
    />
  );
}

if (activePage === "Farming Activities") {
  return (
    <FarmingActivities
      onBack={() => setActivePage("Dashboard")}
    />
  );
}

if (activePage === "Crop Management") {
  return (
    <CropManagement
      onBack={() => setActivePage("Dashboard")}
    />
  );
}

if (activePage === "Incoming Orders") {
  return (
    <SellerOrders
      onBack={() => setActivePage("Dashboard")}
    />
  );
}

if (activePage === "Orders") {
  return (
    <FarmerOrders
      onBack={() => setActivePage("Dashboard")}
    />
  );
}

if (activePage === "Delivery Management") {
  return (
    <DeliveryManagement
      onBack={() => setActivePage("Dashboard")}
    />
  );
}

if (activePage === "My Payments") {
  return (
    <MyPayments
      onBack={() => setActivePage("Dashboard")}
    />
  );
}

  const farmerName =
    user?.full_name || user?.fullName || user?.name || "Farmer";
if (activePage === "My Farms") {
  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        <button
          onClick={() => setActivePage("Dashboard")}
          className="mb-6 text-sm font-semibold text-green-700"
        >
          ← Back to Dashboard
        </button>

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              My Farms
            </h1>
            <p className="mt-2 text-slate-500">
              Manage your registered farms.
            </p>
          </div>

          <button
            onClick={() => setActivePage("Register Farm")}
            className="rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white"
          >
            + Add Farm
          </button>
        </div>

        {farmsLoading ? (
          <p className="text-slate-500">Loading your farms...</p>
        ) : farms.length === 0 ? (
          <div className="rounded-2xl border bg-white p-10 text-center">
            <Sprout className="mx-auto mb-4 text-green-600" size={40} />
            <h2 className="text-xl font-bold">No farms registered</h2>
            <p className="mt-2 text-sm text-slate-500">
              Start by registering your first farm.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {farms.map((farm) => (
              <div
                key={farm.id}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="rounded-xl bg-green-100 p-3 text-green-700">
                    <Sprout size={25} />
                  </div>
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Registered
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  {farm.farm_name}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  📍 {farm.county}
                  {farm.sub_county ? `, ${farm.sub_county}` : ""}
                </p>

                <div className="mt-5 border-t pt-4">
                  <p className="text-sm text-slate-500">Farm Size</p>
                  <p className="mt-1 text-2xl font-bold text-green-700">
                    {farm.size_acres} Acres
                  </p>
                </div>

                {farm.ward && (
                  <p className="mt-3 text-xs text-slate-400">
                    Ward: {farm.ward}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
    
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Mobile header */}
      <header className="flex items-center justify-between border-b bg-white px-5 py-4 lg:hidden">
        <div className="flex items-center gap-2">
          <Sprout className="text-green-700" size={27} />
          <span className="text-xl font-bold text-green-900">AgroSmart</span>
        </div>
        <button onClick={() => setMobileMenu(!mobileMenu)} className="rounded-lg p-2 hover:bg-slate-100">
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className={`${mobileMenu ? "block" : "hidden"} absolute inset-y-0 left-0 z-30 w-72 bg-green-950 text-white lg:relative lg:block lg:min-h-screen`}>
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-7">
            <div className="rounded-xl bg-green-500 p-2">
              <Sprout size={27} />
            </div>
            <div>
              <h1 className="text-xl font-bold">AgroSmart</h1>
              <p className="text-xs text-green-200">Smart Agriculture Platform</p>
            </div>
          </div>

          <div className="px-4 py-6">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-green-300">
              Main Menu
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.name;

                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActivePage(item.name);
                      setMobileMenu(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                      active
                        ? "bg-green-600 font-semibold text-white"
                        : "text-green-100 hover:bg-white/10"
                    }`}
                  >
                    <Icon size={19} />
                    {item.name}
                  </button>
                );
              })}
            </nav>

            <p className="mb-3 mt-10 px-3 text-xs font-semibold uppercase tracking-widest text-green-300">
              Account
            </p>

            <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-white/10">
              <Bell size={19} /> Notifications
            </button>
            <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-white/10">
              <Settings size={19} /> Settings
            </button>
          </div>

          <div className="absolute bottom-0 w-full border-t border-white/10 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 font-bold">
                {farmerName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{farmerName}</p>
                <p className="text-xs text-green-300">Farmer Account</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-green-200 hover:bg-white/10"
            >
              <LogOut size={18} /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-7xl px-5 py-7 md:px-8">
            {/* Top bar */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">Farmer Portal / {activePage}</p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                  {activePage === "Dashboard" ? "Farmer Dashboard" : activePage}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Welcome back, {farmerName}. Here's your farm overview.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button className="relative rounded-xl border bg-white p-3 hover:bg-slate-50">
                  <Bell size={19} />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
                </button>
                <button
                onClick={() => setActivePage("Register Farm")}
                className="flex items-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-800"
                >
                <Plus size={18} /> Add Farm
                </button>
              </div>
            </div>

            {/* Weather banner */}
            <section className="mb-7 overflow-hidden rounded-2xl bg-linear-to-r from-green-800 to-green-600 p-6 text-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-5">
                <div>
                  <p className="text-sm text-green-100">Agricultural overview</p>
                  <h3 className="mt-2 text-2xl font-bold">Grow smarter with AgroSmart</h3>
                  <p className="mt-2 max-w-xl text-sm text-green-100">
                    Manage your farms, monitor crops and connect with agricultural markets.
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-white/10 px-5 py-4">
                  <CloudSun size={35} />
                  <div>
                    <p className="text-sm text-green-100">Weather updates</p>
                    <p className="font-semibold">Coming soon</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Statistics */}
            <section className="mb-8">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Farm Summary</h3>
                <span className="text-xs text-slate-400">Demo data</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="rounded-xl bg-green-50 p-3 text-green-700">
                          <Icon size={22} />
                        </div>
                        <ArrowUpRight size={18} className="text-slate-400" />
                      </div>
                      <p className="mt-5 text-sm text-slate-500">{stat.title}</p>
                      <h4 className="mt-1 text-3xl font-bold text-slate-900">{stat.value}</h4>
                      <p className="mt-1 text-xs text-slate-400">{stat.change}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Crop overview and quick actions */}
            <div className="grid gap-6 xl:grid-cols-3">
              <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">Crop Overview</h3>
                    <p className="mt-1 text-sm text-slate-500">Monitor your crop progress</p>
                  </div>
                  <Sprout className="text-green-700" size={23} />
                </div>

                <div className="space-y-6">
                  {crops.map((crop) => (
                    <div key={crop.name}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-800">{crop.name}</p>
                          <p className="text-xs text-slate-400">{crop.farm}</p>
                        </div>
                        <span className="text-xs font-medium text-green-700">{crop.status}</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div className={`${crop.color} h-full rounded-full`} style={{ width: `${crop.progress}%` }} />
                      </div>
                      <p className="mt-1 text-right text-xs text-slate-400">{crop.progress}%</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-slate-900">Quick Actions</h3>
                <p className="mb-5 mt-1 text-sm text-slate-500">Manage your farm faster</p>

                <div className="space-y-3">
                  {[
                    { label: "Register a new farm", icon: MapPin },
                    { label: "Add a crop", icon: Leaf },
                    { label: "List a product", icon: Package },
                    { label: "Incoming Orders", icon: ShoppingBag },
                  ].map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.label}
                        onClick={() => setActivePage(action.label)}
                        className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left text-sm font-medium hover:border-green-200 hover:bg-green-50"
                      >
                        <span className="rounded-lg bg-green-50 p-2 text-green-700">
                          <Icon size={18} />
                        </span>
                        {action.label}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Recent activity */}
            <section className="mt-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">Recent Activities</h3>
                  <p className="mt-1 text-sm text-slate-500">Your latest farm updates</p>
                </div>
                <CalendarDays className="text-green-700" size={22} />
              </div>

              <div className="divide-y divide-slate-100">
                {activities.map((activity) => {
                  const Icon = activity.icon;
                  return (
                    <div key={activity.title} className="flex items-center gap-4 py-4">
                      <div className="rounded-xl bg-green-50 p-3 text-green-700">
                        <Icon size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{activity.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{activity.detail}</p>
                      </div>
                      <span className="whitespace-nowrap text-xs text-slate-400">{activity.date}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            <footer className="py-7 text-center text-xs text-slate-400">
              © 2026 AgroSmart. Smart Agricultural Management System.
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
