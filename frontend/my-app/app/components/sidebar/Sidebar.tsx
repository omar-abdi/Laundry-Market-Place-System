
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUserStore } from "@/app/userStore/user";

type SidebarProps = {
  mobileOpen: boolean;
  onNavigate: () => void;
};

const navigation = [
  { label: "Dashboard", href: "/userDashbraod" },
  { label: "My Profile", href: "/userDashbraod/profile" },
  { label: "All Users", href: "/userDashbraod/users/all" },
];

export default function Sidebar({
  mobileOpen,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const user = useUserStore((state) => state.user);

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
            item.href === "/userDashbraod"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`block rounded-lg px-4 py-3 text-sm font-medium ${
                active
                  ? "bg-blue-100 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User Information */}
      <div className="absolute bottom-5 left-5 right-5 border-t pt-5">
        <Link href="/userDashbraod/profile" onClick={onNavigate}>
          <p className="font-semibold text-slate-800">
            {user?.username || "User"}
          </p>
          <p className="truncate text-sm text-slate-500">
            {user?.email || ""}
          </p>
        </Link>
      </div>
    </aside>
  );
}
