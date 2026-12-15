"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Building2, Loader2, Mail, MapPin, Phone, Search, Shirt } from "lucide-react";

type Laundry = {
  _id: string;
  laundryName: string;
  phone: string;
  email: string;
  address: string;
  description?: string;
  avatar?: string;
  status: "active" | "inactive";
};

export default function LaundriesPage() {
  const [laundries, setLaundries] = useState<Laundry[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/laundries/all", { withCredentials: true })
      .then((response) => setLaundries(response.data.laundries || []))
      .catch((requestError: unknown) => {
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          setRequiresLogin(true);
        } else {
          setError("Could not load laundry listings. Please try again later.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const activeLaundries = useMemo(
    () => laundries.filter((laundry) => {
      const searchable = `${laundry.laundryName} ${laundry.address}`.toLowerCase();
      return laundry.status === "active" && searchable.includes(query.trim().toLowerCase());
    }),
    [laundries, query]
  );

  return (
    <main className="min-h-[calc(100vh-76px)] bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="overflow-hidden rounded-3xl bg-sky-900 px-6 py-9 text-slate-50 shadow-lg shadow-sky-900/10 sm:px-10 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-50/70">Find your laundry</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Choose a laundry that works for you</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-50/80 sm:text-base">
            Explore active laundry businesses, compare their locations, and contact the one you would like to use.
          </p>
        </section>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-sky-900 sm:text-2xl">Available laundries</h2>
            <p className="mt-1 text-sm text-slate-600">Search by laundry name or location.</p>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search laundries</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or location"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-sky-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10"
            />
          </label>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-sky-900" aria-label="Loading laundries" />
          </div>
        ) : requiresLogin ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <Building2 className="mx-auto h-9 w-9 text-sky-900" />
            <h3 className="mt-4 text-lg font-bold text-sky-900">Log in to explore laundries</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Sign in to view active laundry businesses and their contact details.</p>
            <Link href="/pages/login" className="mt-5 inline-flex rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-slate-50 transition hover:bg-sky-800">Log in</Link>
          </div>
        ) : error ? (
          <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">{error}</div>
        ) : activeLaundries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <Shirt className="mx-auto h-9 w-9 text-sky-900" />
            <h3 className="mt-4 text-lg font-bold text-sky-900">No laundries found</h3>
            <p className="mt-2 text-sm text-slate-600">{query ? "Try a different name or location." : "There are no active laundry listings available right now."}</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {activeLaundries.map((laundry) => (
              <article key={laundry._id} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sky-900/20 hover:shadow-lg hover:shadow-slate-200/70">
                <div className="flex h-40 items-center justify-center bg-slate-50">
                  {laundry.avatar ? (
                    <img src={laundry.avatar} alt={`${laundry.laundryName} logo`} className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-sky-900 shadow-sm">
                      <Shirt className="h-8 w-8" />
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-sky-900">{laundry.laundryName}</h3>
                    <span className="shrink-0 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-bold capitalize text-sky-900">Active</span>
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-sm leading-5 text-slate-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-900" />
                    {laundry.address}
                  </p>
                  {laundry.description && <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">{laundry.description}</p>}
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                    <a href={`tel:${laundry.phone}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-3 py-2.5 text-sm font-bold text-slate-50 transition hover:bg-sky-800">
                      <Phone className="h-4 w-4" /> Call
                    </a>
                    <a href={`mailto:${laundry.email}`} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-sky-900 transition hover:bg-slate-50">
                      <Mail className="h-4 w-4" /> Email
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
