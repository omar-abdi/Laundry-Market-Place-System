
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Home, LayoutDashboard, LogOut } from "lucide-react";
import { useUserStore } from "@/app/userStore/user";

type SidebarProps = {
  mobileOpen: boolean;
  onNavigate: () => void;
};

export default function Sidebar({
  mobileOpen,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // User Store
  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);
  const loading = useUserStore((state) => state.loading);

  // Navigation Links
  const navigation = [
    { label: "Home", href: "/", icon: Home },
    { label: "Dashboard", href: "/userDashbraod", icon: LayoutDashboard },
    ...(!user?.isAdmin ? [{ label: "Notifications", href: "/userDashbraod/notifications", icon: Bell }] : []),
    ...(!user?.isAdmin ? [{ label: "My Orders", href: "/userDashbraod/orders" }] : []),
    { label: "My Profile", href: "/userDashbraod/profile" },

    // Admin only
    ...(user?.isAdmin
      ? [
          {
            label: "All Users",
            href: "/userDashbraod/users/all",
          },
          { label: "Laundry Owners", href: "/userDashbraod/owners" },
          { label: "Laundries", href: "/userDashbraod/laundries" },
          { label: "Register Owner", href: "/userDashbraod/registerowner" },
          { label: "Register Laundry", href: "/userDashbraod/registerlaundry" },
        ]
      : []),
  ];

  // Logout
  const handleLogout = async () => {
    await logout();
    onNavigate();
    router.replace("/");
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r p-5 transition-transform lg:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Logo */}
      <h1 className="mb-10 text-xl font-bold text-blue-600">
        LaundryMarket
      </h1>

      {/* Navigation */}
      <nav className="space-y-2">
        {navigation.map((item) => {
          const active =
            item.href === "/" || item.href === "/userDashbraod"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium ${
                active
                  ? "bg-blue-100 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {item.icon && <item.icon className="h-4 w-4" />}
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User Information */}
      <div className="absolute bottom-5 left-5 right-5 border-t pt-5">
        <Link
          href="/userDashbraod/profile"
          onClick={onNavigate}
        >
          <p className="font-semibold text-slate-800">
            {user?.username || "User"}
          </p>

          <p className="truncate text-sm text-slate-500">
            {user?.email || ""}
          </p>
        </Link>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="mt-4 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          {loading ? "Logging out..." : "Log out"}
        </button>
      </div>
    </aside>
  );
}
