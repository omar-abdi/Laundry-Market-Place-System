"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, PackageCheck, Shirt } from "lucide-react";

// Order-ka macmiilka ee uu backend-ku soo celiyo.
type CustomerOrder = {
  _id: string;
  serviceName: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
  quantity: number;
  totalPrice: number;
  scheduledAt: string;
  createdAt: string;
  status: "pending" | "accepted" | "in_progress" | "ready" | "completed" | "cancelled";
  customerPhone: string;
  deliveryAddress: string;
  notes?: string;
};

// Magaca iyo midabka xaalad kasta si fudud ayaa halkan looga maamulaa.
const statusStyle: Record<CustomerOrder["status"], { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
  accepted: { label: "Accepted", className: "bg-blue-100 text-blue-800" },
  in_progress: { label: "In progress", className: "bg-indigo-100 text-indigo-800" },
  ready: { label: "Ready for pickup", className: "bg-emerald-100 text-emerald-800" },
  completed: { label: "Completed", className: "bg-slate-100 text-slate-700" },
  cancelled: { label: "Cancelled", className: "bg-red-100 text-red-800" },
};

const priceUnit: Record<CustomerOrder["priceType"], string> = {
  per_item: "per item",
  per_kg: "per kg",
  fixed: "fixed price",
};

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bogga user-ka wuxuu soo qaataa dalabyada uu backend-ku ku xiro userId-ga login-ka.
  useEffect(() => {
    let isCurrent = true;

    async function loadOrders() {
      try {
        const response = await axios.get<{ orders: CustomerOrder[] }>(
          "http://localhost:8000/api/orders/my",
          { withCredentials: true }
        );
        if (isCurrent) setOrders(response.data.orders || []);
      } catch (requestError: unknown) {
        if (!isCurrent) return;

        // Haddii session-ku dhacay, login-ka ka dib user-ku halkan ayuu ku soo noqonayaa.
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          router.replace("/pages/login?redirect=%2FuserDashbraod%2Forders");
          return;
        }

        setError(
          axios.isAxiosError(requestError)
            ? requestError.response?.data?.message || "Could not load your orders."
            : "Could not load your orders."
        );
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    void loadOrders();
    return () => {
      isCurrent = false;
    };
  }, [router]);

  return (
    <main className="mx-auto max-w-6xl">
      {/* Cinwaanka iyo sharaxaadda bogga dalabyada. */}
      <header className="mb-7 rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-800 p-6 text-white shadow-lg shadow-blue-900/10 sm:p-9">
        <p className="text-base font-semibold uppercase tracking-[0.14em] text-blue-100">LaundryMarket</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">My Orders</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-blue-100">
          Follow your laundry orders and see when they are ready.
        </p>
      </header>

      {/* Loading, khalad, dalab la'aan, iyo liiska dalabyada ayaa halkan lagu kala muujiyaa. */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-3xl border border-slate-200 bg-white">
          <Loader2 className="h-8 w-8 animate-spin text-blue-700" aria-label="Loading orders" />
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <section className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <Shirt className="mx-auto h-10 w-10 text-blue-700" />
          <h2 className="mt-4 text-2xl font-bold text-slate-900">No orders yet</h2>
          <p className="mt-2 text-base text-slate-500">Choose a laundry service to place your first order.</p>
          <Link href="/pages/laundries" className="mt-6 inline-flex rounded-xl bg-blue-700 px-5 py-3.5 text-base font-bold text-white transition hover:bg-blue-800">
            Browse laundries
          </Link>
        </section>
      ) : (
        <section className="space-y-4">
          {orders.map((order) => {
            const status = statusStyle[order.status];
            return (
              <article key={order._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                {/* Adeegga iyo wadarta waxaa loo muujinayaa cinwaan muuqda; lambarku wuu ka yar yahay. */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <PackageCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{order.serviceName}</h2>
                      <p className="mt-1 text-base text-slate-500">Order #{order._id}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <span className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${status.className}`}>{status.label}</span>
                    <span className="text-xl font-extrabold text-slate-900 sm:text-2xl">{order.totalPrice.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>
                  </div>
                </div>

                {/* Faahfaahinta pickup-ka iyo qiimaynta order-ka. */}
                <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-6 text-base sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="font-medium text-slate-500">Pickup time</dt>
                    <dd className="mt-1.5 font-semibold leading-6 text-slate-800">{new Date(order.scheduledAt).toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Quantity</dt>
                    <dd className="mt-1.5 font-semibold leading-6 text-slate-800">{order.quantity} {priceUnit[order.priceType]}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Price at order time</dt>
                    <dd className="mt-1.5 font-semibold leading-6 text-slate-800">{order.price.toLocaleString("en-US", { maximumFractionDigits: 2 })} / {priceUnit[order.priceType]}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Pickup address</dt>
                    <dd className="mt-1.5 font-semibold leading-6 text-slate-800">{order.deliveryAddress}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Phone</dt>
                    <dd className="mt-1.5 font-semibold leading-6 text-slate-800">{order.customerPhone}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Order placed</dt>
                    <dd className="mt-1.5 font-semibold leading-6 text-slate-800">{new Date(order.createdAt).toLocaleDateString()}</dd>
                  </div>
                  {order.notes && (
                    <div className="sm:col-span-2 lg:col-span-3">
                      <dt className="font-medium text-slate-500">Notes</dt>
                      <dd className="mt-1.5 font-semibold leading-6 text-slate-800">{order.notes}</dd>
                    </div>
                  )}
                </dl>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
