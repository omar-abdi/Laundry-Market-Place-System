"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, ShoppingCart, Trash2 } from "lucide-react";
import { useOrderStore } from "@/app/orderStore/order";
import { useUserStore } from "@/app/userStore/user";

const priceLabels = { per_item: "per item", per_kg: "per kg", fixed: "fixed price" };

export default function CartPage() {
  const { items, updateQuantity, removeFromCart } = useOrderStore();
  const clearCart = useOrderStore((state) => state.clearCart);
  const user = useUserStore((state) => state.user);
  const hasHydrated = useUserStore((state) => state.hasHydrated);
  const [phone, setPhone] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [scheduledAt, setScheduledAt] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isOwner, setIsOwner] = useState(false);
  const [checkingOwner, setCheckingOwner] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!user) {
      setCheckingOwner(false);
      return;
    }
    let active = true;
    axios.get<{ isOwner: boolean }>("/api/owner-dashboard/role-check", {
      withCredentials: true,
    }).then((response) => {
      if (!active) return;
      setIsOwner(response.data.isOwner);
      if (response.data.isOwner) clearCart();
    }).catch(() => {
      if (active) setIsOwner(false);
    }).finally(() => {
      if (active) setCheckingOwner(false);
    });
    return () => { active = false; };
  }, [clearCart, hasHydrated, user]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    const pickupTime = scheduledAt ? new Date(`${scheduledAt}:00+03:00`) : new Date(Number.NaN);
    if (!scheduledAt || Number.isNaN(pickupTime.getTime()) || pickupTime <= new Date()) {
      setError("Fadlan dooro waqti pickup oo mustaqbalka ah.");
      return;
    }

    setSubmitting(true);
    let completed = 0;
    try {
      // Adeeg kasta waxaa loo diraa endpoint-ka order-ka ee backend-ka.
      for (const item of items) {
        await axios.post("/api/orders", {
          serviceId: item.serviceId,
          quantity: item.quantity,
          scheduledAt: pickupTime.toISOString(),
          phone: (phone ?? user?.phone ?? "").trim(),
          address: (address ?? user?.address ?? "").trim(),
          notes: notes.trim(),
        }, { withCredentials: true });
        removeFromCart(item.serviceId);
        completed += 1;
      }
      setSuccess(`${completed} adeeg ayaa si guul leh loo xaqiijiyay.`);
      setScheduledAt("");
      setNotes("");
    } catch (requestError: unknown) {
      const message = axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Dalabka lama dirin. Fadlan mar kale isku day."
        : "Dalabka lama dirin. Fadlan mar kale isku day.";
      setError(completed > 0
        ? `${completed} adeeg waa la xaqiijiyay. Adeegyada haray wali cart-ka ayay ku jiraan. ${message}`
        : message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!hasHydrated || checkingOwner) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>;

  if (isOwner) return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-extrabold text-sky-900">Owner-ku dalab ma samayn karo</h1>
      <p className="mt-3 text-sm text-slate-600">Waxaad booqan kartaa bogagga laundries-ka, laakiin dalab macmiil ma samayn kartid.</p>
      <Link href="/owner-dashboard" className="mt-6 inline-flex rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white">Aad Owner Dashboard-ka</Link>
    </main>
  );

  return (
    <main className="min-h-[calc(100vh-76px)] bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/pages/laundries" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-900"><ArrowLeft className="h-4 w-4" /> Ku noqo laundries</Link>
        <header className="mt-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Dalabkaaga</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-sky-900"><ShoppingCart className="h-8 w-8" /> Cart-ka</h1>
          <p className="mt-2 text-sm text-slate-600">Dib u eeg adeegyada, geli xogta pickup-ka, kadib xaqiiji.</p>
        </header>

        {items.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <ShoppingCart className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-xl font-bold text-sky-900">Cart-kaagu waa madhan yahay</h2>
            <p className="mt-2 text-sm text-slate-600">Dooro adeeg aad rabto si uu halkan uga muuqdo.</p>
            <Link href="/pages/laundries" className="mt-6 inline-flex rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800">Raadi adeegyo</Link>
            {success && <p role="status" className="mt-5 text-sm font-semibold text-emerald-700">{success}</p>}
          </section>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="space-y-3">
              {items.map((item) => (
                <article key={item.serviceId} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {item.imageUrl ? <img src={item.imageUrl} alt={`${item.serviceName} sawir`} className="h-48 w-full object-cover" /> : <div className="flex h-32 items-center justify-center bg-sky-50"><ShoppingCart className="h-9 w-9 text-sky-300" /></div>}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.laundryName}</p><h2 className="mt-1 text-xl font-bold text-sky-900">{item.serviceName}</h2></div><button type="button" onClick={() => removeFromCart(item.serviceId)} aria-label={`Ka saar ${item.serviceName}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></div>
                    {item.description && <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-6 text-slate-600">{item.description}</p>}
                    <div className="mt-4 rounded-xl bg-sky-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-sky-700">Qiimaha adeegga</p><p className="mt-1 text-xl font-extrabold text-sky-950">                    {item.price.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 })} <span className="text-sm font-semibold">/ {priceLabels[item.priceType]}</span></p></div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <label htmlFor={`quantity-${item.serviceId}`} className="text-sm font-semibold text-slate-700">{item.priceType === "per_kg" ? "Tirada (kg)" : item.priceType === "per_item" ? "Tirada" : "Tirada"}</label>
                    <input id={`quantity-${item.serviceId}`} type="number" min={item.priceType === "fixed" ? 1 : item.priceType === "per_kg" ? 0.1 : 1} step={item.priceType === "per_kg" ? 0.1 : 1} value={item.quantity} disabled={item.priceType === "fixed"} onChange={(event) => { const quantity = event.currentTarget.valueAsNumber; if (Number.isFinite(quantity) && quantity > 0) updateQuantity(item.serviceId, quantity); }} className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 disabled:bg-slate-100" />
                  </div>
                  <p className="mt-3 text-right text-sm font-bold text-sky-900">Wadarta: {(item.price * item.quantity).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 })}</p>
                  </div>
                </article>
              ))}
              <Link href="/pages/laundries" className="inline-flex text-sm font-semibold text-sky-900 hover:underline">+ Ku dar adeeg kale</Link>
            </section>

            <form onSubmit={handleConfirm} className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-sky-900">Xaqiiji dalabka</h2>
              <div><label htmlFor="cart-phone" className="mb-1.5 block text-sm font-semibold text-slate-700">Telefoonka</label><input id="cart-phone" type="tel" required autoComplete="tel" value={phone ?? user?.phone ?? ""} onChange={(event) => setPhone(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-sky-500" /></div>
              <div><label htmlFor="cart-address" className="mb-1.5 block text-sm font-semibold text-slate-700">Cinwaanka pickup-ka</label><input id="cart-address" required autoComplete="street-address" value={address ?? user?.address ?? ""} onChange={(event) => setAddress(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-sky-500" /></div>
              <div><label htmlFor="cart-time" className="mb-1.5 block text-sm font-semibold text-slate-700">Waqtiga pickup-ka (Mogadishu, UTC+3)</label><input id="cart-time" type="datetime-local" required value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-sky-500" /><p className="mt-1 text-xs text-slate-500">Dooro maalin iyo saacad ku jirta waqtiga pickup-ka ee laundry-ga.</p></div>
              <div><label htmlFor="cart-notes" className="mb-1.5 block text-sm font-semibold text-slate-700">Faahfaahin kale (ikhtiyaari)</label><textarea id="cart-notes" rows={3} maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-sky-500" /></div>
              <div className="flex justify-between border-t border-slate-100 pt-4"><span className="font-semibold text-slate-600">Wadarta guud</span><span className="text-xl font-extrabold text-sky-900">{total.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 })}</span></div>
              <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><strong>Lacag-bixin:</strong> Cash marka laundry-gu qaado ama kuu keeno.</div>
              {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</p>}
              <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-sky-800 disabled:opacity-60">{submitting && <Loader2 className="h-4 w-4 animate-spin" />}{submitting ? "Waa la xaqiijinayaa…" : "Xaqiiji dalabka"}</button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
