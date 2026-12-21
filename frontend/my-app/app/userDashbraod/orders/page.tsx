
"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Loader2,
  PackageCheck,
  Shirt,
  Clock3,
  CheckCircle2,
  Truck,
  MapPin,
  Phone,
  CalendarDays,
  ArrowRight,
  ShoppingBag,
  RefreshCw,
  Bell,
} from "lucide-react";

type CustomerOrder = {
  _id: string;
  serviceName: string;
  serviceImageUrl?: string;
  serviceDescription?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
  quantity: number;
  totalPrice: number;
  scheduledAt: string;
  createdAt: string;
  status:
    | "pending"
    | "accepted"
    | "in_progress"
    | "ready"
    | "completed"
    | "cancelled";
  customerPhone: string;
  deliveryAddress: string;
  notes?: string;
};

type OrderNotification = { _id: string; title: string; message: string; createdAt: string; readAt?: string };

const statusStyle: Record<
  CustomerOrder["status"],
  { label: string; color: string; dot: string }
> = {
  pending: {
    label: "Pending",
    color: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  accepted: {
    label: "Accepted",
    color: "bg-blue-50 text-blue-700 ring-blue-200",
    dot: "bg-blue-500",
  },
  in_progress: {
    label: "In Progress",
    color: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    dot: "bg-indigo-500",
  },
  ready: {
    label: "Ready for Pickup",
    color: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  completed: {
    label: "Completed",
    color: "bg-slate-100 text-slate-700 ring-slate-200",
    dot: "bg-slate-500",
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
  },
};

const priceUnit: Record<CustomerOrder["priceType"], string> = {
  per_item: "per item",
  per_kg: "per kg",
  fixed: "fixed price",
};

const progressSteps = [
  "pending",
  "accepted",
  "in_progress",
  "ready",
  "completed",
] as const;

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(date: string) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OrderProgress({ status }: { status: CustomerOrder["status"] }) {
  const currentStep = progressSteps.indexOf(
    status as (typeof progressSteps)[number]
  );

  if (status === "cancelled") {
    return (
      <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
        This order has been cancelled.
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700">
          Order progress
        </p>
        <p className="text-xs font-medium text-slate-500">
          {Math.max(currentStep, 0) + 1} of 5 steps
        </p>
      </div>

      <div className="flex items-center">
        {progressSteps.map((step, index) => {
          const completed = index <= currentStep;

          return (
            <div key={step} className="flex flex-1 items-center">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  completed
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {completed ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <span className="text-xs">{index + 1}</span>
                )}
              </div>

              {index !== progressSteps.length - 1 && (
                <div
                  className={`h-1 flex-1 ${
                    index < currentStep ? "bg-blue-600" : "bg-slate-100"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex justify-between text-[10px] font-medium text-slate-400 sm:text-xs">
        <span>Pending</span>
        <span>Accepted</span>
        <span>Processing</span>
        <span>Ready</span>
        <span>Done</span>
      </div>
    </div>
  );
}

export default function MyOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState<OrderNotification[]>([]);

  useEffect(() => {
    let isCurrent = true;

    async function loadOrders() {
      try {
        const response = await axios.get<{ orders: CustomerOrder[] }>(
          "http://localhost:8000/api/orders/my",
          { withCredentials: true }
        );

        if (isCurrent) {
          setOrders(response.data.orders || []);
        }

        // Ogeysiisyadu waa qayb dheeraad ah; haddii ay fashilmaan, orders-ka weli waa la muujiyaa.
        try {
          const notificationResponse = await axios.get<{ notifications: OrderNotification[] }>(
            "http://localhost:8000/api/orders/my/notifications",
            { withCredentials: true }
          );
          if (isCurrent) setNotifications(notificationResponse.data.notifications || []);
        } catch {
          if (isCurrent) setNotifications([]);
        }
      } catch (requestError: unknown) {
        if (!isCurrent) return;

        if (
          axios.isAxiosError(requestError) &&
          requestError.response?.status === 401
        ) {
          router.replace(
            "/pages/login?redirect=%2FuserDashbraod%2Forders"
          );
          return;
        }

        setError(
          axios.isAxiosError(requestError)
            ? requestError.response?.data?.message ||
                "Could not load your orders."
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

  const activeOrders = orders.filter(
    (order) =>
      !["completed", "cancelled"].includes(order.status)
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "completed"
  ).length;

  const totalSpent = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((total, order) => total + order.totalPrice, 0);

  return (
    <main className="min-h-screen bg-slate-50/80 px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page heading */}
        <header className="mb-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                <Shirt size={14} />
                LaundryMarket
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                My Orders
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
                Manage your laundry orders and track their progress.
              </p>
            </div>

            <Link
              href="/pages/laundries"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <ShoppingBag size={17} />
              New Order
              <ArrowRight size={16} />
            </Link>
          </div>
        </header>

        {notifications.length > 0 && (
          <section aria-label="Order notifications" className="mb-7 rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-blue-950"><Bell className="h-5 w-5" /> Cusboonaysiinta dalabka</h2>
            <ul className="mt-3 space-y-2">
              {notifications.slice(0, 5).map((notification) => (
                <li key={notification._id} className="rounded-xl bg-white px-4 py-3">
                  <p className="font-semibold text-slate-900">{notification.title}</p>
                  <p className="mt-1 text-sm text-slate-700">{notification.message}</p>
                  <time className="mt-1 block text-xs text-slate-500">{formatDateTime(notification.createdAt)}</time>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-3xl border border-slate-200 bg-white">
            <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
            <p className="text-sm font-medium text-slate-500">
              Loading your orders...
            </p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6"
          >
            <p className="font-semibold text-red-700">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-red-700 hover:underline"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <section className="mb-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Total Orders
                    </p>
                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {orders.length}
                    </h2>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <PackageCheck size={23} />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Active Orders
                    </p>
                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {activeOrders}
                    </h2>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Clock3 size={23} />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Completed
                    </p>
                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {completedOrders}
                    </h2>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <CheckCircle2 size={23} />
                  </div>
                </div>
              </div>
            </section>

            {/* Orders heading */}
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Your Orders
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  A complete history of your laundry bookings.
                </p>
              </div>
              <span className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200">
                {orders.length} Orders
              </span>
            </div>

            {/* Empty state */}
            {orders.length === 0 ? (
              <section className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Shirt size={30} />
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">
                  No orders yet
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  You haven't placed any laundry orders yet. Find a laundry
                  and book your first service.
                </p>
                <Link
                  href="/pages/laundries"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700"
                >
                  Browse Laundries
                  <ArrowRight size={16} />
                </Link>
              </section>
            ) : (
              <section className="space-y-5">
                {orders.map((order) => {
                  const status = statusStyle[order.status];

                  return (
                    <article
                      key={order._id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                    >
                      {/* Order top section */}
                      <div className="grid gap-5 border-b border-slate-100 p-5 sm:grid-cols-[180px_1fr] sm:p-6 lg:grid-cols-[220px_1fr_auto]">
                        {order.serviceImageUrl ? <img src={order.serviceImageUrl} alt={`${order.serviceName} sawir`} className="h-40 w-full rounded-xl object-cover sm:h-36 lg:h-40" /> : <div className="flex h-32 items-center justify-center rounded-xl bg-blue-50 text-blue-600 sm:h-36 lg:h-40"><Shirt size={34} /></div>}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-700"><Shirt size={14} /> Adeegga dalabka</div>
                          <div className="mt-2">
                            <h3 className="text-lg font-bold text-slate-900">
                              {order.serviceName}
                            </h3>
                            {order.serviceDescription && <p className="mt-2 text-sm leading-6 text-slate-600">{order.serviceDescription}</p>}
                            <p className="mt-1 break-all text-xs text-slate-400">
                              Order ID: #{order._id}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4 sm:col-span-2 lg:col-span-1 lg:min-w-44 lg:flex-col lg:items-end">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${status.color}`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${status.dot}`}
                            />
                            {status.label}
                          </span>

                          <div className="text-right">
                            <p className="text-xs text-slate-400">
                              Total amount
                            </p>
                            <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                              {order.totalPrice.toLocaleString("en-US", {
                                maximumFractionDigits: 2,
                              })}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6">

                        {/* Progress */}
                        <OrderProgress status={order.status} />

                        {/* Order details */}
                        <div className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">
                          <div className="flex gap-3">
                            <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
                            <div>
                              <p className="text-xs font-medium text-slate-400">
                                Pickup Time
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {formatDateTime(order.scheduledAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Shirt className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
                            <div>
                              <p className="text-xs font-medium text-slate-400">
                                Quantity
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {order.quantity} {priceUnit[order.priceType]}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
                            <div>
                              <p className="text-xs font-medium text-slate-400">
                                Price at Order Time
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {order.price.toLocaleString("en-US", {
                                  maximumFractionDigits: 2,
                                })}{" "}
                                / {priceUnit[order.priceType]}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
                            <div>
                              <p className="text-xs font-medium text-slate-400">
                                Pickup Address
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {order.deliveryAddress}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Phone className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
                            <div>
                              <p className="text-xs font-medium text-slate-400">
                                Phone Number
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {order.customerPhone}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
                            <div>
                              <p className="text-xs font-medium text-slate-400">
                                Order Placed
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {formatDate(order.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Customer notes */}
                        {order.notes && (
                          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                              Your Instructions
                            </p>
                            <p className="mt-2 text-sm leading-6 text-slate-700">
                              {order.notes}
                            </p>
                          </div>
                        )}

                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
