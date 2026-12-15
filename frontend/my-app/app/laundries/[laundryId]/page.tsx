"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, Mail, MapPin, Phone, Shirt } from "lucide-react";

type Laundry = {
  _id: string;
  laundryName: string;
  phone: string;
  email: string;
  address: string;
  description?: string;
  avatar?: string;
};

type LaundryService = {
  _id: string;
  serviceName: string;
  description?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
};

const priceLabels: Record<LaundryService["priceType"], string> = {
  per_item: "per item",
  per_kg: "per kg",
  fixed: "fixed price",
};

export default function LaundryDetailsPage() {
  const { laundryId } = useParams<{ laundryId: string }>();
  const [laundry, setLaundry] = useState<Laundry | null>(null);
  const [services, setServices] = useState<LaundryService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!laundryId) return;

    Promise.all([
      axios.get(`http://localhost:8000/api/laundries/${laundryId}`),
      axios.get(`http://localhost:8000/api/services?laundryId=${laundryId}`),
    ])
      .then(([laundryResponse, servicesResponse]) => {
        setLaundry(laundryResponse.data.laundry);
        setServices(servicesResponse.data.services || []);
      })
      .catch((requestError: unknown) => {
        setError(
          axios.isAxiosError(requestError)
            ? requestError.response?.data?.message || "Could not load laundry details."
            : "Could not load laundry details."
        );
      })
      .finally(() => setLoading(false));
  }, [laundryId]);

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>;
  }

  if (error || !laundry) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">{error || "Laundry not found."}</p>
        <Link href="/laundries" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-900"><ArrowLeft className="h-4 w-4" /> Browse laundries</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <Link href="/laundries" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-900 transition hover:text-sky-700">
          <ArrowLeft className="h-4 w-4" /> All laundries
        </Link>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid lg:grid-cols-[1fr_1.2fr]">
            <div className="flex min-h-64 items-center justify-center bg-slate-100 lg:min-h-80">
              {laundry.avatar ? (
                <img src={laundry.avatar} alt={`${laundry.laundryName} logo`} className="h-full max-h-96 w-full object-cover" />
              ) : (
                <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-sky-900 shadow-sm"><Shirt className="h-10 w-10" /></span>
              )}
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Laundry details</p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-sky-900 sm:text-4xl">{laundry.laundryName}</h1>
              {laundry.description && <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">{laundry.description}</p>}
              <div className="mt-6 space-y-3 text-sm text-slate-600">
                <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-900" />{laundry.address}</p>
                <a href={`tel:${laundry.phone}`} className="flex items-center gap-2.5 hover:text-sky-900"><Phone className="h-4 w-4 text-sky-900" />{laundry.phone}</a>
                <a href={`mailto:${laundry.email}`} className="flex items-center gap-2.5 break-all hover:text-sky-900"><Mail className="h-4 w-4 shrink-0 text-sky-900" />{laundry.email}</a>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">What they offer</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-sky-900 sm:text-3xl">Services and prices</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Compare the available services and their pricing before contacting the laundry.</p>
          </div>

          {services.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
              <Shirt className="mx-auto h-8 w-8 text-sky-900" />
              <h3 className="mt-3 font-bold text-sky-900">No active services listed yet</h3>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {services.map((service) => (
                <article key={service._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="text-lg font-bold text-sky-900">{service.serviceName}</h3>
                  {service.description && <p className="mt-2 text-sm leading-6 text-slate-600">{service.description}</p>}
                  <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{priceLabels[service.priceType]}</span>
                    <span className="text-xl font-extrabold text-sky-900">{service.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
