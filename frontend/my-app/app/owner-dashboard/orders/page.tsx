"use client";

import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { ClipboardList, Loader2, RefreshCw } from "lucide-react";

// Xogta dalabka iyo macmiilka ee owner-ku u baahan yahay si uu u fuliyo adeegga.
type OwnerOrder = {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  serviceName: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
  quantity: number;
  totalPrice: number;
  scheduledAt: string;
  createdAt: string;
  notes?: string;
  status: "pending" | "accepted" | "in_progress" | "ready" | "completed" | "cancelled";
};

// Ficilladan ayaa qeexaya tallaabooyinka owner-ku ka qaadi karo xaalad kasta.
const nextStatuses: Record<OwnerOrder["status"], { value: OwnerOrder["status"]; label: string }[]> = {
  pending: [
    { value: "accepted", label: "Accept order" },
    { value: "cancelled", label: "Cancel order" },
  ],
  accepted: [
    { value: "in_progress", label: "Start processing" },
    { value: "cancelled", label: "Cancel order" },
  ],
  in_progress: [{ value: "ready", label: "Mark ready" }],
  ready: [{ value: "completed", label: "Mark completed" }],
  completed: [],
  cancelled: [],
};

const statusClass: Record<OwnerOrder["status"], string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-blue-100 text-blue-800",
  in_progress: "bg-indigo-100 text-indigo-800",
  ready: "bg-emerald-100 text-emerald-800",
  completed: "bg-slate-100 text-slate-700",
  cancelled: "bg-red-100 text-red-800",
};

const priceUnit: Record<OwnerOrder["priceType"], string> = {
  per_item: "per item",
  per_kg: "per kg",
  fixed: "fixed price",
};

export default function OwnerOrdersPage() {
  const [orders, setOrders] = useState<OwnerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Backend-ku wuxuu hubiyaa in owner-ku helo kaliya dalabyada laundry-giisa.
  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get<{ orders: OwnerOrder[] }>(
        "http://localhost:8000/api/orders/owner",
        { withCredentials: true }
      );
      setOrders(response.data.orders || []);
    } catch (requestError: unknown) {
      setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Could not load customer orders."
          : "Could not load customer orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Dalabyada waxaa la soo qaadaa marka owner-ku furo boggan.
  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  // U dir xaaladda cusub backend-ka, kadibna cusboonaysii safka dalabka.
  async function changeStatus(orderId: string, status: OwnerOrder["status"]) {
    setUpdatingOrderId(orderId);
    setError("");
    try {
      const response = await axios.patch<{ order: OwnerOrder }>(
        `http://localhost:8000/api/orders/${orderId}/status`,
        { status },
        { withCredentials: true }
      );
      setOrders((currentOrders) =>
        currentOrders.map((order) => order._id === orderId ? response.data.order : order)
      );
    } catch (requestError: unknown) {
      setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Could not update order status."
          : "Could not update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  return (
    <main className="mx-auto max-w-6xl">
      {/* Cinwaanka bogga iyo badhanka dib-u-cusboonaysiinta. */}
      <header className="mb-7 flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-800 p-6 text-white shadow-lg shadow-blue-900/10 sm:flex-row sm:items-center sm:justify-between sm:p-9">
        <div>
          <p className="text-base font-semibold uppercase tracking-[0.14em] text-blue-100">Owner workspace</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Customer Orders</h1>
          <p className="mt-3 text-base leading-7 text-blue-100">Review customer details and move orders through each step.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadOrders()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-5 py-3.5 text-base font-bold text-white transition hover:bg-white/25 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      {/* Loading iyo khaladaadka API-ga. */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-3xl border border-slate-200 bg-white">
          <Loader2 className="h-8 w-8 animate-spin text-blue-700" aria-label="Loading orders" />
        </div>
      ) : error ? (
        <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : null}

      {/* Haddii aysan jirin dalabyo, owner-ku wuxuu arkaa fariin cad. */}
      {!loading && !error && orders.length === 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <ClipboardList className="mx-auto h-10 w-10 text-blue-700" />
          <h2 className="mt-4 text-2xl font-bold text-slate-900">No customer orders yet</h2>
          <p className="mt-2 text-base text-slate-500">New orders for your laundry will appear here.</p>
        </section>
      )}

      {/* Kaarka order kasta wuxuu isku daraa xogta macmiilka iyo adeegga la dalbaday. */}
      {!loading && orders.length > 0 && (
        <section className="space-y-5">
          {orders.map((order) => (
            <article key={order._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div>
                  {/* Adeeggu waa cinwaanka order-ka; aqoonsiga waxaa loo akhrin karaa si ka yar. */}
                  <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Order #{order._id}</p>
                  <h2 className="mt-1.5 text-2xl font-bold text-slate-900">{order.serviceName}</h2>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className={`rounded-full px-3.5 py-1.5 text-sm font-bold capitalize ${statusClass[order.status]}`}>
                    {order.status.replace("_", " ")}
                  </span>
                  <span className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    {order.totalPrice.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Macmiilka waxaa la tusayaa xogta uu ku qoray dalabkan. */}
              <div className="grid gap-7 p-6 text-base sm:grid-cols-2 sm:p-7 lg:grid-cols-3">
                <div>
                  {/* Xogta macmiilka waa muhiim, sidaas darteed qoraal muuqda ayaa loo adeegsadaa. */}
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Customer</h3>
                  <p className="mt-2 text-lg font-semibold leading-6 text-slate-900">{order.customerName}</p>
                  <a href={`mailto:${order.customerEmail}`} className="mt-1.5 block break-all text-base leading-6 text-blue-700 hover:underline">{order.customerEmail}</a>
                  <a href={`tel:${order.customerPhone}`} className="mt-1.5 block text-base leading-6 text-blue-700 hover:underline">{order.customerPhone}</a>
                </div>

                {/* Cinwaanka, waqtiga pickup-ka iyo tirada order-ka. */}
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Pickup details</h3>
                  <p className="mt-2 text-base font-semibold leading-6 text-slate-900">{order.deliveryAddress}</p>
                  <p className="mt-1.5 text-base leading-6 text-slate-600">{new Date(order.scheduledAt).toLocaleString()}</p>
                  <p className="mt-1.5 text-base leading-6 text-slate-600">{order.quantity} {priceUnit[order.priceType]}</p>
                </div>

                {/* Qiimaha waqtiga la dalbaday iyo tilmaamaha macmiilka. */}
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Order information</h3>
                  <p className="mt-2 text-base leading-6 text-slate-700">Unit price: {order.price.toLocaleString("en-US", { maximumFractionDigits: 2 })} / {priceUnit[order.priceType]}</p>
                  <p className="mt-1.5 text-base leading-6 text-slate-700">Placed: {new Date(order.createdAt).toLocaleString()}</p>
                  {order.notes && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-base leading-6 text-slate-600">Note: {order.notes}</p>}
                </div>
              </div>

              {/* Badhannada hoose waxay raacayaan status transitions-ka backend-ka. */}
              {nextStatuses[order.status].length > 0 && (
                <div className="flex flex-wrap gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
                  {nextStatuses[order.status].map((nextStatus) => (
                    <button
                      key={nextStatus.value}
                      type="button"
                      onClick={() => void changeStatus(order._id, nextStatus.value)}
                      disabled={updatingOrderId === order._id}
                      className={`rounded-xl px-5 py-3 text-base font-bold transition disabled:opacity-50 ${
                        nextStatus.value === "cancelled"
                          ? "border border-red-200 bg-white text-red-700 hover:bg-red-50"
                          : "bg-blue-700 text-white hover:bg-blue-800"
                      }`}
                    >
                      {updatingOrderId === order._id ? "Updating…" : nextStatus.label}
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
