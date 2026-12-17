"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Loader2, MapPin, Shirt } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOrderStore } from "@/app/orderStore/order";
import { useUserStore } from "@/app/userStore/user";

type LaundryService = { _id: string; laundryId: string; serviceName: string; description?: string; price: number; priceType: "per_item" | "per_kg" | "fixed" };
type Laundry = { _id: string; laundryName: string; address: string };
const priceLabels = { per_item: "per item", per_kg: "per kg", fixed: "fixed price" };

export default function ServicesPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const hasHydrated = useUserStore((state) => state.hasHydrated);
  const addToCart = useOrderStore((state) => state.addToCart);
  const [services, setServices] = useState<LaundryService[]>([]);
  const [laundries, setLaundries] = useState<Laundry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedId, setAddedId] = useState("");

  useEffect(() => {
    Promise.all([
      axios.get("http://localhost:8000/api/services"),
      axios.get("http://localhost:8000/api/laundries/all"),
    ]).then(([serviceResponse, laundryResponse]) => {
      setServices(serviceResponse.data.services || []);
      setLaundries(laundryResponse.data.laundries || []);
    }).catch(() => setError("Adeegyada lama soo qaadi karin. Fadlan mar kale isku day."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-[calc(100vh-76px)] bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-3xl bg-sky-900 px-6 py-9 text-white shadow-lg sm:px-10 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Laundry services</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Dooro adeegga kuu habboon</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">Adeegyada aad doorato ku dar cart-ka, kadibna halkaas ka xaqiiji dalabkaaga.</p>
        </section>

        {loading ? <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>
          : error ? <p role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</p>
            : services.length === 0 ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center"><Shirt className="mx-auto h-9 w-9 text-sky-900" /><h2 className="mt-4 text-lg font-bold text-sky-900">Adeegyo lama hayo</h2><p className="mt-2 text-sm text-slate-600">Waqtigan xaadirka ah ma jiraan adeegyo diyaar ah.</p></div>
              : <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{services.map((service) => {
                const laundry = laundries.find((entry) => entry._id === service.laundryId);
                return <article key={service._id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{laundry?.laundryName || "Laundry"}</p>
                  <h2 className="mt-2 text-xl font-bold text-sky-900">{service.serviceName}</h2>
                  {service.description && <p className="mt-2 text-sm leading-6 text-slate-600">{service.description}</p>}
                  {laundry?.address && <p className="mt-3 flex items-center gap-2 text-sm text-slate-500"><MapPin className="h-4 w-4 text-sky-900" />{laundry.address}</p>}
                  <div className="mt-auto flex items-baseline justify-between gap-3 border-t border-slate-100 pt-4 mt-5"><span className="text-xs font-semibold uppercase text-slate-500">{priceLabels[service.priceType]}</span><span className="text-xl font-extrabold text-sky-900">{service.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span></div>
                  <button type="button" onClick={() => {
                    if (!hasHydrated || !user) {
                      router.push(`/pages/login?redirect=${encodeURIComponent("/pages/services")}`);
                      return;
                    }
                    addToCart({ serviceId: service._id, laundryId: service.laundryId, laundryName: laundry?.laundryName || "Laundry", serviceName: service.serviceName, price: service.price, priceType: service.priceType });
                    setAddedId(service._id);
                    window.setTimeout(() => setAddedId(""), 1800);
                  }} className="mt-5 w-full rounded-xl bg-sky-900 px-4 py-3 text-sm font-bold text-white hover:bg-sky-800">{addedId === service._id ? "Cart-ka waa lagu daray ✓" : "Ku dar cart-ka"}</button>
                  <Link href={`/pages/laundries/${service.laundryId}`} className="mt-3 text-center text-sm font-semibold text-sky-900 hover:underline">Faahfaahinta laundry-ga</Link>
                </article>;
              })}</div>}
        <Link href="/pages/cart" className="mt-7 inline-flex rounded-xl border border-sky-900 px-5 py-3 text-sm font-bold text-sky-900 hover:bg-sky-50">Eeg cart-ka</Link>
      </div>
    </main>
  );
}
