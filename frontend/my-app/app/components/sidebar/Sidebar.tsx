"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useUserStore } from "@/app/userStore/user";

type IconName = "dashboard" | "profile" | "users";

type SidebarProps = {
  mobileOpen: boolean;
  onNavigate: () => void;
};

const navigation = [
  { label: "Dashboard", href: "/userDashbroad", icon: "dashboard" },
  { label: "My Profile", href: "/userDashbroad/profile", icon: "profile" },
  { label: "All Users", href: "/userDashbroad/users/all", icon: "users" },
] as const;

function NavigationIcon({ name }: { name: IconName }) {
  const sharedProps = {
    className: "h-5 w-5 shrink-0",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    "aria-hidden": true as const,
  };

  if (name === "dashboard") {
    return (
      <svg {...sharedProps}>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </svg>
    );
  }

  if (name === "profile") {
    return (
      <svg {...sharedProps}>
        <circle cx="12" cy="8" r="3.5" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5 20a7 7 0 0 1 14 0"
        />
      </svg>
    );
  }

  return (
    <svg {...sharedProps}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 20v-1.5a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4V20m16 0v-1.5a4 4 0 0 0-3-3.87M14 4.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
      />
    </svg>
  );
}

export default function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const user = useUserStore((state) => state.user);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const initial = user?.Name.trim().charAt(0).toUpperCase() || "U";

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-[60] flex w-72 flex-col border-r border-slate-200 bg-white shadow-xl shadow-slate-900/[0.04] transition-transform duration-300 lg:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
      aria-label="Dashboard sidebar"
    >
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 8.5h16l-1.2 11H5.2L4 8.5ZM3 5h18M8 5l1 3.5m7-3.5-1 3.5M8 13h8m-7 3h6"
            />
          </svg>
        </div>
        <div>
          <p className="text-base font-bold tracking-tight text-slate-900">
            Laundry<span className="text-blue-600">Market</span>
          </p>
          <p className="text-xs text-slate-500">Dashboard workspace</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          Workspace
        </p>
        {navigation.map((item) => {
          const active =
            item.href === "/userDashbroad"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                active
                  ? "bg-blue-50 text-blue-700 ring-1 ring-blue-100"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <NavigationIcon name={item.icon} />
              <span>{item.label}</span>
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-4">
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          Signed in as
        </p>
        <Link
          href="/userDashbroad/profile"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-3 rounded-2xl bg-slate-50 p-3 transition hover:bg-blue-50"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
            {hydrated ? initial : "…"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {hydrated ? user?.Name || "Signed-in user" : "Loading account"}
            </p>
            <p className="truncate text-xs text-slate-500">
              {hydrated ? user?.email || "View profile" : ""}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
