"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth-store";
import {
  LayoutDashboard,
  Package,
  Tag,
  Users,
  ShoppingCart,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  const isAdmin = user?.role === "admin";
  const isWarehouse = user?.role === "warehouse";
  const isCashier = user?.role === "cashier";

  const menuItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    // Products & Categories for Warehouse only
    ...(isWarehouse
      ? [
          { label: "Products", href: "/dashboard/products", icon: Package },
          { label: "Categories", href: "/dashboard/categories", icon: Tag },
        ]
      : []),
    // Transactions for Cashier & Admin (for monitoring)
    ...(isCashier || isAdmin
      ? [
          {
            label: "Transactions",
            href: "/dashboard/transactions",
            icon: ShoppingCart,
          },
        ]
      : []),
    // Users for Admin only
    ...(isAdmin
      ? [{ label: "Users", href: "/dashboard/users", icon: Users }]
      : []),
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case "admin":
        return "bg-indigo-500/20 text-indigo-300";
      case "cashier":
        return "bg-emerald-500/20 text-emerald-300";
      case "warehouse":
        return "bg-amber-500/20 text-amber-300";
      default:
        return "bg-slate-500/20 text-slate-300";
    }
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2.5 rounded-xl bg-white/90 backdrop-blur-sm shadow-lg border border-slate-200 text-slate-700 hover:bg-white"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-[260px] bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white transform transition-transform duration-300 ease-out z-40 lg:relative lg:translate-x-0 flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="px-6 py-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <ShoppingCart size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Market</h1>
              <p className="text-[11px] text-slate-400 font-medium">Management System</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Menu
          </p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <Icon size={18} className={isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300"} />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight size={14} className="text-indigo-200" />}
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="px-3 py-4 border-t border-white/[0.06]">
          <div className="px-3 py-3 rounded-xl bg-white/[0.04] mb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold shadow-lg">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase ${getRoleBadge(user?.role)}`}>
                  {user?.role}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-30 lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
