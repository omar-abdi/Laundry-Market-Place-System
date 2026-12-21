"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, MapPin, Shirt } from "lucide-react";
import { useUserStore } from "@/app/userStore/user";
import { useOrderStore } from "@/app/orderStore/order";

type Laundry = { _id: string; laundryName: string; address: string; description?: string; avatar?: string };
type LaundryService = {
  _id: string;
  laundryId: string;
  serviceName: string;
  description?: string;
  imageUrl?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
};

const priceLabels = { per_item: "per item", per_kg: "per kg", fixed: "fixed price" };

export default function LaundryDetailsPage() {
  const { laundryId } = useParams<{ laundryId: string }>();
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const hasHydrated = useUserStore((state) => state.hasHydrated);
  const addToCart = useOrderStore((state) => state.addToCart);
  const [laundry, setLaundry] = useState<Laundry | null>(null);
  const [services, setServices] = useState<LaundryService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedServiceId, setAddedServiceId] = useState("");

  useEffect(() => {
    if (hasHydrated && !user && laundryId) {
      const detailsPath = `/pages/laundries/${laundryId}`;
      router.replace(`/pages/login?redirect=${encodeURIComponent(detailsPath)}`);
    }
  }, [hasHydrated, user, laundryId, router]);

  useEffect(() => {
    if (!hasHydrated || !laundryId || !user) return;
    Promise.all([
      axios.get(`http://localhost:8000/api/laundries/${laundryId}`),
      axios.get(`http://localhost:8000/api/services?laundryId=${laundryId}`),
    ])
      .then(([laundryResponse, servicesResponse]) => {
        setLaundry(laundryResponse.data.laundry);
        setServices(servicesResponse.data.services || []);
      })
      .catch((requestError: unknown) => setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Could not load laundry details."
          : "Could not load laundry details."
      ))
      .finally(() => setLoading(false));
  }, [hasHydrated, laundryId, user]);

  if (!hasHydrated || loading) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>;
  if (!user) return <div className="min-h-[60vh]" />;
  if (error || !laundry) return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-center">
      <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">{error || "Laundry not found."}</p>
      <Link href="/pages/laundries" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-900"><ArrowLeft className="h-4 w-4" /> Browse laundries</Link>
    </main>
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <Link href="/pages/laundries" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-900"><ArrowLeft className="h-4 w-4" /> All laundries</Link>
        <section className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[1fr_1.2fr]">
          <div className="flex min-h-56 items-center justify-center bg-slate-100">
            {laundry.avatar ? <img src={laundry.avatar} alt={`${laundry.laundryName} logo`} className="h-full max-h-96 w-full object-cover" /> : <Shirt className="h-12 w-12 text-sky-900" />}
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Laundry details</p>
            <h1 className="mt-3 text-3xl font-extrabold text-sky-900">{laundry.laundryName}</h1>
            {laundry.description && <p className="mt-4 text-sm leading-6 text-slate-600">{laundry.description}</p>}
            <p className="mt-5 flex items-start gap-2.5 text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-900" />{laundry.address}</p>
          </div>
        </section>

        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">What they offer</p>
            <h2 className="mt-2 text-2xl font-extrabold text-sky-900 sm:text-3xl">Services and prices</h2>
            <p className="mt-2 text-sm text-slate-600">Dooro adeegyada aad rabto; waxaad ka xaqiijin kartaa cart-ka.</p>
          </div>
          {services.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center"><Shirt className="mx-auto h-8 w-8 text-sky-900" /><h3 className="mt-3 font-bold text-sky-900">No active services listed yet</h3></div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {services.map((service) => (
                <article key={service._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {service.imageUrl && <img src={service.imageUrl} alt={`${service.serviceName} sawir`} className="h-44 w-full object-cover" />}
                  <div className="p-5">
                  <h3 className="text-lg font-bold text-sky-900">{service.serviceName}</h3>
                  {service.description && <p className="mt-2 text-sm leading-6 text-slate-600">{service.description}</p>}
                  <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{priceLabels[service.priceType]}</span>
                    <span className="text-xl font-extrabold text-sky-900">{service.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart({
                        serviceId: service._id,
                        laundryId: service.laundryId || laundry._id,
                        laundryName: laundry.laundryName,
                        serviceName: service.serviceName,
                        description: service.description,
                        imageUrl: service.imageUrl,
                        price: service.price,
                        priceType: service.priceType,
                      });
                      setAddedServiceId(service._id);
                      window.setTimeout(() => setAddedServiceId(""), 1800);
                    }}
                    className="mt-5 w-full rounded-xl bg-sky-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-sky-800"
                  >{addedServiceId === service._id ? "Cart-ka waa lagu daray ✓" : "Ku dar cart-ka"}</button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <Link href="/pages/cart" className="mt-6 inline-flex rounded-xl border border-sky-900 px-5 py-3 text-sm font-bold text-sky-900 transition hover:bg-sky-50">Eeg cart-ka</Link>
        </section>
      </div>
    </main>
  );
}
