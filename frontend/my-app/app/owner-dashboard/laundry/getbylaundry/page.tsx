"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Loader2, Mail, MapPin, Pencil, Phone, Shirt, UserRound } from "lucide-react";

type Laundry = {
  _id: string;
  laundryName: string;
  phone: string;
  email: string;
  address: string;
  description?: string;
  avatar?: string;
  status: "active" | "inactive";
  createdAt: string;
};

export default function GetLaundryPage() {
  const [laundry, setLaundry] = useState<Laundry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/owner-dashboard/laundry", { withCredentials: true })
      .then((response) => setLaundry(response.data.laundry || response.data))
      .catch((requestError) => setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Failed to load laundry"
          : "Something went wrong"
      ))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="animate-spin text-sky-900" size={36} /></div>;
  }

  if (error) {
    return <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">{error}</div>;
  }

  if (!laundry) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center">
        <Shirt className="mx-auto text-sky-900" size={32} />
        <h2 className="mt-5 text-xl font-bold text-sky-900">No Laundry Found</h2>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Business overview</p>
          <h1 className="mt-2 text-3xl font-extrabold text-sky-900 sm:text-4xl">My Laundry</h1>
        </div>
        <Link href="/owner-dashboard/laundry/update" className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-800">
          <Pencil size={16} />
          Update Laundry
        </Link>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-sky-900 px-6 pb-16 pt-8 sm:px-9 sm:pt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-50/70">Laundry profile</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-50 sm:text-3xl">{laundry.laundryName}</h2>
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-12 flex items-end justify-between">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-slate-50 shadow-md sm:h-28 sm:w-28">
              {laundry.avatar ? <img src={laundry.avatar} alt={laundry.laundryName} className="h-full w-full object-cover" /> : <Shirt size={42} className="text-sky-900" />}
            </div>
            <span className={`mb-2 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold capitalize ${laundry.status === "active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
              <CheckCircle2 size={15} /> {laundry.status}
            </span>
          </div>

          <div className="mt-5">
            <h2 className="text-2xl font-extrabold text-sky-900">{laundry.laundryName}</h2>
            <p className="mt-3 flex items-start gap-2 text-sm text-slate-600"><MapPin size={18} className="mt-0.5 shrink-0" /> {laundry.address}</p>
          </div>

          <div className="mt-8 grid gap-3 border-t border-slate-200 pt-7 sm:grid-cols-2">
            <InfoCard icon={<Shirt size={21} />} label="Laundry Name" value={laundry.laundryName} />
            <InfoCard icon={<Phone size={21} />} label="Phone Number" value={laundry.phone} />
            <InfoCard icon={<Mail size={21} />} label="Email Address" value={laundry.email} />
            <InfoCard icon={<CalendarDays size={21} />} label="Registered Date" value={new Date(laundry.createdAt).toLocaleDateString()} />
            <div className="sm:col-span-2"><InfoCard icon={<UserRound size={21} />} label="Description" value={laundry.description || "No description available"} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-4 sm:p-5">
      <div className="rounded-xl bg-white p-3 text-sky-900 shadow-sm">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1.5 break-words text-base font-bold text-sky-900">{value}</p>
      </div>
    </div>
  );
}
