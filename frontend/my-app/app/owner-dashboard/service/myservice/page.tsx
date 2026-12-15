
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  Loader2,
  Plus,
  Shirt,
  Tag,
  DollarSign,
  FileText,
  CheckCircle2,
  XCircle,
  Layers,
} from "lucide-react";

type Service = {
  _id: string;
  serviceName: string;
  description?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
  status: "active" | "inactive";
};

const priceLabels: Record<Service["priceType"], string> = {
  per_item: "Shay kasta",
  per_kg: "Kiilo kasta",
  fixed: "Qiime go'an",
};

export default function MyServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/services/my", {
        withCredentials: true,
      })
      .then((response) => {
        setServices(response.data.services || []);
      })
      .catch((err: unknown) => {
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.message || "Adeegyada lama soo helin."
            : "Waxbaa khaldamay."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">

      {/* Page Header */}
      <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-sky-700">
            Maamulka Laundry-ga
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Adeegyadayda
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Maamul oo la soco adeegyada iyo qiimayaasha Laundry-gaaga.
          </p>
        </div>

        <Link
          href="/owner-dashboard/service/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800"
        >
          <Plus size={18} />
          Ku dar adeeg cusub
        </Link>
      </header>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-sky-900" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && services.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-900">
            <Shirt size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Weli adeeg lama diiwaangelin
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Ku dar adeegyada Laundry-gaaga si macaamiishu u arkaan
            adeegyada aad bixiso iyo qiimahooda.
          </p>

          <Link
            href="/owner-dashboard/service/add"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-800"
          >
            <Plus size={18} />
            Diiwaangeli adeeg
          </Link>
        </div>
      )}

      {/* Services */}
      {!loading && !error && services.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Liiska adeegyada
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Wadarta adeegyada: {services.length}
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <article
                key={service._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-slate-100 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-900">
                    <Shirt size={22} />
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      service.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {service.status === "active" ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <XCircle size={14} />
                    )}

                    {service.status === "active"
                      ? "Shaqaynaya"
                      : "Aan shaqaynayn"}
                  </span>
                </div>

                {/* Service Name */}
                <div className="space-y-5 p-5">
                  <div>
                    <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      <Tag size={14} />
                      Magaca adeegga
                    </p>

                    <h3 className="text-xl font-bold text-slate-900">
                      {service.serviceName}
                    </h3>
                  </div>

                  {/* Description */}
                  <div>
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      <FileText size={14} />
                      Faahfaahinta adeegga
                    </p>

                    <p className="min-h-[60px] text-sm leading-6 text-slate-600">
                      {service.description || "Faahfaahin lama gelin."}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <DollarSign size={14} />
                      Qiimaha adeegga
                    </p>

                    <p className="mt-2 text-2xl font-extrabold text-sky-900">
                      ${service.price.toLocaleString("en-US", {
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>

                  {/* Price Type */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
                      <Layers size={16} />
                      Nooca qiimaha
                    </p>

                    <span className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-bold text-sky-900">
                      {priceLabels[service.priceType]}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
