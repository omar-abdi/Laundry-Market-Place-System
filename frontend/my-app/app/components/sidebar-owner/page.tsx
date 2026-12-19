"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ListChecks,
  Shirt,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useUserStore } from "@/app/userStore/user";

const navigation = [
  { label: "Dashboard", href: "/owner-dashboard", icon: LayoutDashboard },
  { label: "My Laundry", href: "/owner-dashboard/laundry", icon: Shirt },
  { label: "Customer Orders", href: "/owner-dashboard/orders", icon: ClipboardList },
  { label: "Notifications", href: "/owner-dashboard/notifications", icon: Bell },
  { label: "Employees", href: "/owner-dashboard/emplo", icon: BriefcaseBusiness },
  { label: "My Profile", href: "/owner-dashboard/profile-owner", icon: UserRound },
  { label: "My Services", href: "/owner-dashboard/service/myservice", icon: ListChecks },
];

function Page() {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useUserStore((state) => state.logout);
  const loading = useUserStore((state) => state.loading);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadUnreadCount = async () => {
      try {
        const response = await axios.get<{ unreadCount: number }>(
          "http://localhost:8000/api/owner-dashboard/notifications",
          { withCredentials: true }
        );
        if (active) setUnreadCount(response.data.unreadCount || 0);
      } catch {
        if (active) setUnreadCount(0);
      }
    };

    void loadUnreadCount();
    const intervalId = window.setInterval(() => void loadUnreadCount(), 15000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-200/80 bg-white px-4 py-6">
      <Link href="/owner-dashboard" className="mb-10 flex items-center gap-3 px-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-200">
          <Shirt className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-base font-extrabold tracking-tight text-slate-900">
            LaundryMarket
          </span>
          <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Owner portal
          </span>
        </span>
      </Link>

      <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
        Workspace
      </div>
      <nav aria-label="Owner navigation" className="space-y-1.5">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = href === "/owner-dashboard"
            ? pathname === href
            : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all duration-200 ${
                active
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-200"
                  : "text-slate-600 hover:translate-x-0.5 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className={`h-[18px] w-[18px] ${active ? "text-white" : "text-slate-400 transition group-hover:text-blue-600"}`} />
              <span className="flex-1">{label}</span>
              {href === "/owner-dashboard/notifications" && unreadCount > 0 && (
                <span className={`min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-bold ${active ? "bg-white text-blue-700" : "bg-rose-100 text-rose-700"}`}>
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
              {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4">
          <div className="flex items-center gap-2 text-blue-700">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold">Owner workspace</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Your laundry and team, together in one place.
          </p>
        </div>

        <Link
          href="/owner-dashboard/profile-owner"
          className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition hover:border-blue-100 hover:shadow-md"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
            <UserRound className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-slate-800">Owner account</span>
            <span className="mt-0.5 block text-[11px] text-slate-500">Manage your profile</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-slate-400" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <LogOut className="h-[18px] w-[18px]" />
          {loading ? "Logging out…" : "Log out"}
        </button>
      </div>
    </aside>
  );
}

export default Page;
