
import { useState } from "react";
import {
  ShoppingBasket,
  LayoutDashboard,
  ShoppingCart,
  Package,
  User,
  LogOut,
  Menu,
  X,
  CreditCard,
} from "lucide-react";

import Marketplace from "./Marketplace";
import MyOrders from "./MyOrders";
import MyPayments from "./MyPayments";

export default function BuyerDashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Marketplace");
  const [mobileMenu, setMobileMenu] = useState(false);

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Marketplace", icon: ShoppingBasket },
    { name: "My Orders", icon: ShoppingCart },
    { name: "My Profile", icon: User },
    { name: "Payments", icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* MOBILE MENU BUTTON */}
      <button
        onClick={() => setMobileMenu(!mobileMenu)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-agro-800 text-white p-3 rounded-xl"
      >
        {mobileMenu ? <X /> : <Menu />}
      </button>

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-agro-900 text-white flex flex-col transform transition-transform duration-300 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-7 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-3 rounded-xl">
              <ShoppingBasket size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">AgroSmart</h1>
              <p className="text-xs text-green-200">
                Buyer Portal
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 border-b border-white/10">
          <p className="text-xs text-green-200">SIGNED IN AS</p>
          <h2 className="font-semibold mt-2">
            {user.fullName}
          </h2>
          <p className="text-sm text-green-200 mt-1">
            {user.email}
          </p>
        </div>

        <nav className="flex-1 p-5 space-y-2">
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
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition ${
                  active
                    ? "bg-white text-agro-900 font-semibold"
                    : "text-green-100 hover:bg-white/10"
                }`}
              >
                <Icon size={20} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="p-5 border-t border-white/10">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-200 hover:bg-white/10"
          >
            <LogOut size={20} />
            Sign out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 p-5 lg:p-8 pt-20 lg:pt-8">

        {activePage === "Marketplace" && (
          <Marketplace />
        )}

        {activePage === "My Orders" && (
          <MyOrders/>
        )}

        {activePage === "Payments" && (
          <MyPayments/>
        )}

        {activePage === "Dashboard" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome, {user.fullName}!
            </h1>

            <p className="text-gray-500 mt-2">
              Discover fresh agricultural products directly from farmers.
            </p>

            <button
              onClick={() => setActivePage("Marketplace")}
              className="mt-7 bg-agro-700 text-white px-6 py-3 rounded-xl font-semibold hover:bg-agro-800"
            >
              Explore Marketplace
            </button>
          </div>
        )}

        {activePage === "My Orders" && (
          <div>
            <h1 className="text-2xl font-bold">My Orders</h1>
            <p className="text-gray-500 mt-2">
              Your order management module will be developed next.
            </p>
          </div>
        )}

        {activePage === "My Profile" && (
          <div>
            <h1 className="text-2xl font-bold">My Profile</h1>
            <div className="bg-white rounded-2xl p-6 mt-6 max-w-xl shadow-sm">
              <p className="text-gray-500 text-sm">Full name</p>
              <p className="font-semibold mb-4">{user.fullName}</p>

              <p className="text-gray-500 text-sm">Email address</p>
              <p className="font-semibold mb-4">{user.email}</p>

              <p className="text-gray-500 text-sm">Account role</p>
              <p className="font-semibold capitalize">Buyer</p>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
