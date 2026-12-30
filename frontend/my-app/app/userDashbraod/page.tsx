"use client";

import Link from "next/link";
import axios from "axios";
import { useEffect, useState } from "react";
import { Bell, Building2, ClipboardList, Plus, Shirt, UserRound, Users } from "lucide-react";
import { useUserStore } from "@/app/userStore/user";

type OrderNotification = { _id: string; title: string; message: string; createdAt: string };
type AdminSummary = {
  users: { total: number; active: number };
  owners: { total: number; active: number };
  laundries: { total: number; active: number };
  orders: { total: number; completed: number; cancelled: number };
  paidRevenueUsd: number;
};

const adminCards = [
  { title: "Users", description: "Raadi users-ka, eeg account-yadooda iyo status-kooda.", href: "/userDashbraod/users/all", icon: Users, action: "Maamul users" },
  { title: "Laundry owners", description: "Arag owners-ka, oo dhaqaaji ama jooji account-kooda.", href: "/userDashbraod/owners", icon: UserRound, action: "Maamul owners" },
  { title: "Register owner", description: "User jira ku xidh owner profile cusub.", href: "/userDashbraod/registerowner", icon: Plus, action: "Diiwaangeli owner" },
  { title: "Laundries", description: "Arag oo wax ka beddel xogta laundry-ga.", href: "/userDashbraod/laundries", icon: Building2, action: "Maamul laundries" },
  { title: "My Profile", description: "Eeg oo cusboonaysii xogta account-kaaga admin-ka.", href: "/userDashbraod/profile", icon: UserRound, action: "Fur profile-ka" },
  { title: "Register laundry", description: "Owner hore ugu diiwaangashan ku xidh laundry.", href: "/userDashbraod/registerlaundry", icon: Shirt, action: "Diiwaangeli laundry" },
];

export default function UserDashboardPage() {
  const user = useUserStore((state) => state.user);
  const hasHydrated = useUserStore((state) => state.hasHydrated);
  const [notifications, setNotifications] = useState<OrderNotification[]>([]);
  const [adminSummary, setAdminSummary] = useState<AdminSummary | null>(null);
  const [adminSummaryError, setAdminSummaryError] = useState("");
  const isAdmin = user?.isAdmin === true;
  const cards = isAdmin ? adminCards : [
    { title: "My Orders", description: "La soco dalabyada, pickup-ka iyo status-ka.", href: "/userDashbraod/orders", icon: ClipboardList, action: "Eeg dalabyada" },
    { title: "My Profile", description: "Eeg oo cusboonaysii xogta account-kaaga.", href: "/userDashbraod/profile", icon: UserRound, action: "Fur profile-ka" },
  ];

  useEffect(() => {
    // Customer-ka uun ayaa dashboard-kan ka soo qaata order notifications-ka.
    if (!hasHydrated || isAdmin) return;
    let active = true;
    axios.get<{ notifications: OrderNotification[] }>(
      "/api/orders/my/notifications",
      { withCredentials: true }
    ).then((response) => {
      if (active) setNotifications(response.data.notifications || []);
    }).catch(() => {
      if (active) setNotifications([]);
    });
    return () => { active = false; };
  }, [hasHydrated, isAdmin]);

  useEffect(() => {
    if (!hasHydrated || !isAdmin) return;
    let active = true;
    axios.get<AdminSummary>("/api/users/admin/dashboard", { withCredentials: true })
      .then((response) => { if (active) setAdminSummary(response.data); })
      .catch((requestError: unknown) => {
        if (active) {
          setAdminSummaryError(axios.isAxiosError(requestError)
            ? requestError.response?.data?.message || "Admin summary lama la soo qaadi karin."
            : "Admin summary lama la soo qaadi karin.");
        }
      });
    return () => { active = false; };
  }, [hasHydrated, isAdmin]);

  return (
    <main className="mx-auto max-w-6xl">
      <header className="mb-8 rounded-3xl bg-gradient-to-br from-slate-950 to-blue-900 p-6 text-white shadow-lg sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-200">LaundryMarket</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{isAdmin ? "Admin dashboard" : "Dashboard"}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">{isAdmin ? "Maamul accounts-ka users, owners-ka iyo laundries-ka marketplace-ka." : "Maamul profile-kaaga oo la soco dalabyada laundry-ga."}</p>
      </header>
      {!isAdmin && notifications.length > 0 && (
        <section aria-label="Order notifications" className="mb-7 rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-blue-950"><Bell className="h-5 w-5" /> Cusboonaysiinta dalabka</h2>
          <ul className="mt-3 space-y-2">
            {notifications.slice(0, 3).map((notification) => (
              <li key={notification._id} className="rounded-xl bg-white px-4 py-3">
                <p className="font-semibold text-slate-900">{notification.title}</p>
                <p className="mt-1 text-sm text-slate-700">{notification.message}</p>
                <time className="mt-1 block text-xs text-slate-500">{new Date(notification.createdAt).toLocaleString()}</time>
              </li>
            ))}
          </ul>
        </section>
      )}
      {isAdmin && adminSummaryError && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{adminSummaryError}</p>}
      {isAdmin && adminSummary && (
        <section aria-label="Marketplace overview" className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[
            { label: "Users", value: `${adminSummary.users.active} active / ${adminSummary.users.total}` },
            { label: "Owners", value: `${adminSummary.owners.active} active / ${adminSummary.owners.total}` },
            { label: "Laundries", value: `${adminSummary.laundries.active} active / ${adminSummary.laundries.total}` },
            { label: "Orders", value: `${adminSummary.orders.total} total · ${adminSummary.orders.completed} done` },
            { label: "Payments collected", value: adminSummary.paidRevenueUsd.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }) },
          ].map(({ label, value }) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">{label}</p>
              <p className="mt-2 text-lg font-extrabold text-slate-900">{value}</p>
            </article>
          ))}
        </section>
      )}
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ title, description, href, icon: Icon, action }) => (
          <Link key={href} href={href} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg sm:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-800"><Icon className="h-5 w-5" /></span>
            <h2 className="mt-5 text-lg font-bold text-slate-900">{title}</h2>
            <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{description}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">{action}<span aria-hidden="true" className="transition group-hover:translate-x-1">→</span></span>
          </Link>
        ))}
      </section>
    </main>
  );
}
