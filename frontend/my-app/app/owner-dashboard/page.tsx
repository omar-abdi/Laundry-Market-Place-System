"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  Loader2,
  MapPin,
  RefreshCw,
  Shirt,
} from "lucide-react";

type DashboardSummary = {
  owner: { fullName: string; ownerCode: string; status: "active" | "inactive" };
  laundry: {
    id: string;
    laundryName: string;
    phone: string;
    email: string;
    address: string;
    status: "active" | "inactive";
  };
  totals: { totalEmployees: number; totalOrders: number; totalServices: number };
};

const dashboardLinks = [
  { label: "Manage orders", href: "/owner-dashboard/orders", icon: ClipboardList, description: "Review new orders and update their status." },
  { label: "Manage services", href: "/owner-dashboard/service/myservice", icon: Shirt, description: "View the services and prices offered by your laundry." },
  { label: "Manage employees", href: "/owner-dashboard/emplo", icon: BriefcaseBusiness, description: "Keep your laundry team information up to date." },
];

export default function OwnerDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    axios.get("http://localhost:8000/api/owner-dashboard/dashboard-summary", { withCredentials: true })
      .then((response) => { if (active) setSummary(response.data); })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Dashboard summary lama la soo qaadi karin."
          : "Dashboard summary lama la soo qaadi karin.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function refreshSummary() {
    setRefreshing(true);
    setError("");
    try {
      const response = await axios.get("http://localhost:8000/api/owner-dashboard/dashboard-summary", { withCredentials: true });
      setSummary(response.data);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Dashboard summary lama cusboonaysiin."
        : "Dashboard summary lama cusboonaysiin.");
    } finally {
      setRefreshing(false);
    }
  }

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-9 w-9 animate-spin text-sky-900" aria-label="Loading owner dashboard" /></div>;
  }

  if (error && !summary) {
    return (
      <main className="mx-auto max-w-4xl rounded-3xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">Owner dashboard</p>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Dashboard-ka lama soo qaadi karin</h1>
        <p role="alert" className="mt-3 text-sm text-slate-600">{error}</p>
        <button type="button" onClick={() => void refreshSummary()} disabled={refreshing} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-60">
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Mar kale isku day
        </button>
      </main>
    );
  }

  if (!summary) return null;

  const metrics = [
    { label: "Total orders", value: summary.totals.totalOrders, icon: ClipboardList, href: "/owner-dashboard/orders", tone: "bg-blue-50 text-blue-800" },
    { label: "Services", value: summary.totals.totalServices, icon: Shirt, href: "/owner-dashboard/service/myservice", tone: "bg-violet-50 text-violet-800" },
    { label: "Employees", value: summary.totals.totalEmployees, icon: BriefcaseBusiness, href: "/owner-dashboard/emplo", tone: "bg-emerald-50 text-emerald-800" },
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-8 pb-10">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-950 via-sky-900 to-blue-800 px-6 py-8 text-white shadow-lg shadow-sky-950/10 sm:px-9 sm:py-10">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-100/75">Owner workspace</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Ku soo dhowow, {summary.owner.fullName}</h1>
            <p className="mt-2 text-sm text-sky-100 sm:text-base">Halkan kala soco hawlaha iyo waxqabadka laundry-gaaga.</p>
          </div>
          <button type="button" onClick={() => void refreshSummary()} disabled={refreshing} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold transition hover:bg-white/15 disabled:opacity-60">
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
          </button>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>}

      <section aria-label="Laundry summary" className="grid gap-4 sm:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon, href, tone }) => (
          <Link key={label} href={href} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
            <div className="flex items-center justify-between"><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span><ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-sky-800" /></div>
            <p className="mt-5 text-sm font-semibold text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{value.toLocaleString()}</p>
          </Link>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-900"><Building2 className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Your laundry</p><h2 className="mt-1 text-xl font-bold text-slate-900">{summary.laundry.laundryName}</h2></div></div>
          <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold capitalize ${summary.laundry.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{summary.laundry.status}</span>
        </div>
        <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 text-sm text-slate-600 sm:grid-cols-2">
          <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-800" />{summary.laundry.address}</p>
          <p>{summary.laundry.phone} · {summary.laundry.email}</p>
          <p className="text-xs text-slate-500">Owner code: <span className="font-semibold text-slate-700">{summary.owner.ownerCode}</span></p>
        </div>
      </section>

      <section>
        <div className="mb-4"><p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Quick actions</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Maamul laundry-gaaga</h2></div>
        <div className="grid gap-4 md:grid-cols-3">
          {dashboardLinks.map(({ label, href, icon: Icon, description }) => (
            <Link key={href} href={href} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-sky-200 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-sky-900"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-4 font-bold text-slate-900">{label}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-900">Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
