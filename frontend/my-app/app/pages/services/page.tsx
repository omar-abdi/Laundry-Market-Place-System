
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Loader2, MapPin, Shirt, ArrowRight } from "lucide-react";

type LaundryService = {
  _id: string;
  laundryId: string;
  serviceName: string;
  description?: string;
  imageUrl?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
};

type Laundry = {
  _id: string;
  laundryName: string;
  address: string;
};

const priceLabels = {
  per_item: "Per Item",
  per_kg: "Per KG",
  fixed: "Fixed Price",
};

export default function ServicesPage() {
  const [services, setServices] = useState<LaundryService[]>([]);
  const [laundries, setLaundries] = useState<Laundry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      axios.get("http://localhost:8000/api/services"),
      axios.get("http://localhost:8000/api/laundries/all"),
    ])
      .then(([serviceResponse, laundryResponse]) => {
        setServices(serviceResponse.data.services || []);
        setLaundries(laundryResponse.data.laundries || []);
      })
      .catch(() => setError("Adeegyada lama soo qaadi karin. Fadlan mar kale isku day."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <section className="rounded-3xl bg-sky-900 px-6 py-12 text-white shadow-lg sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-200">
            Our Services
          </p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Discover Our Laundry Services
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-sky-100">
            Explore quality laundry services from trusted laundries.
            Find the right service and choose the laundry that suits you.
          </p>
        </section>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-sky-900" />
          </div>
        ) : error ? (
          <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </p>
        ) : services.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <Shirt className="mx-auto h-10 w-10 text-sky-900" />
            <h2 className="mt-4 text-lg font-bold text-sky-900">
              No Services Available
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              There are currently no services available.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const laundry = laundries.find(
                (entry) => entry._id === service.laundryId
              );

              return (
                <article
                  key={service._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-52 overflow-hidden bg-slate-100">
                    {service.imageUrl ? (
                      <img
                        src={service.imageUrl}
                        alt={service.serviceName}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Shirt className="h-12 w-12 text-slate-300" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
                      {laundry?.laundryName || "Laundry"}
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-slate-900">
                      {service.serviceName}
                    </h2>

                    <p className="mt-2 line-clamp-3 min-h-[72px] text-sm leading-6 text-slate-500">
                      {service.description || "Quality laundry service for your clothes."}
                    </p>

                    {laundry?.address && (
                      <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                        <MapPin className="h-4 w-4 shrink-0 text-sky-800" />
                        {laundry.address}
                      </p>
                    )}

                    <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-xs font-semibold text-slate-400">
                          {priceLabels[service.priceType]}
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-sky-900">
                          ${service.price.toLocaleString("en-US", {
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>

                      <Link
                        href={`/pages/laundries/${service.laundryId}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-sky-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-sky-800"
                      >
                        View Laundry
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
