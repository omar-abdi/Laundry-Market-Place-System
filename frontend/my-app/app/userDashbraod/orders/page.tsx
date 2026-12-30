
"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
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
  CalendarClock,
  Ban,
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
  currency?: "USD";
  paymentMethod?: "cash";
  paymentStatus?: "unpaid" | "paid";
  paymentPaidAt?: string;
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
type CustomerReview = { orderId: string };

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
  const [actionError, setActionError] = useState("");
  const [actionBusyId, setActionBusyId] = useState("");
  const [rescheduleOrder, setRescheduleOrder] = useState<CustomerOrder | null>(null);
  const [newPickup, setNewPickup] = useState("");
  const [reviewedOrderIds, setReviewedOrderIds] = useState<string[]>([]);
  const [reviewingOrderId, setReviewingOrderId] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);

  function toLocalDateTimeValue(value: string) {
    const date = new Date(value);
    return new Date(date.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 16);
  }

  async function changeOrder(order: CustomerOrder, action: "cancel" | "reschedule", scheduledAt?: string) {
    if (action === "cancel" && !window.confirm("Ma hubtaa inaad baajinayso dalabkan?")) return;
    setActionBusyId(order._id); setActionError("");
    try {
      const pickupDate = scheduledAt ? new Date(`${scheduledAt}:00+03:00`).toISOString() : undefined;
      const response = await axios.patch<{ order: CustomerOrder }>(`/api/orders/${order._id}/customer`, { action, ...(pickupDate ? { scheduledAt: pickupDate } : {}) }, { withCredentials: true });
      setOrders((current) => current.map((item) => item._id === order._id ? response.data.order : item));
      setRescheduleOrder(null); setNewPickup("");
    } catch (requestError: unknown) {
      setActionError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Dalabka lama beddeli karin." : "Dalabka lama beddeli karin.");
    } finally { setActionBusyId(""); }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>, orderId: string) {
    event.preventDefault();
    setReviewBusy(true);
    setReviewError("");
    try {
      await axios.post("/api/reviews", {
        orderId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      }, { withCredentials: true });
      setReviewedOrderIds((current) => [...current, orderId]);
      setReviewingOrderId("");
      setReviewComment("");
    } catch (requestError: unknown) {
      setReviewError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Qiimaynta lama dirin."
        : "Qiimaynta lama dirin.");
    } finally {
      setReviewBusy(false);
    }
  }

  function printReceipt(orderId: string) {
    const receipt = document.getElementById(`order-${orderId}`);
    if (!receipt) return;
    const cleanup = () => {
      document.body.classList.remove("printing-receipt");
      receipt.classList.remove("selected-receipt");
    };
    document.body.classList.add("printing-receipt");
    receipt.classList.add("selected-receipt");
    window.addEventListener("afterprint", cleanup, { once: true });
    window.print();
  }

  useEffect(() => {
    let isCurrent = true;

    async function loadOrders() {
      try {
        const [response, reviewResponse] = await Promise.all([
          axios.get<{ orders: CustomerOrder[] }>("/api/orders/my", { withCredentials: true }),
          axios.get<{ reviews: CustomerReview[] }>("/api/reviews/my", { withCredentials: true }),
        ]);

        if (isCurrent) {
          setOrders(response.data.orders || []);
          setReviewedOrderIds((reviewResponse.data.reviews || []).map((review) => review.orderId));
        }

        // Ogeysiisyadu waa qayb dheeraad ah; haddii ay fashilmaan, orders-ka weli waa la muujiyaa.
        try {
          const notificationResponse = await axios.get<{ notifications: OrderNotification[] }>(
            "/api/orders/my/notifications",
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
                      id={`order-${order._id}`}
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
                                style: "currency",
                                currency: "USD",
                                maximumFractionDigits: 2,
                              })}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6">

                        {/* Progress */}
                        <OrderProgress status={order.status} />
                        {order.status === "pending" && <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => { setRescheduleOrder(order); setNewPickup(toLocalDateTimeValue(order.scheduledAt)); setActionError(""); }} disabled={actionBusyId === order._id} className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-50"><CalendarClock className="h-4 w-4" /> Beddel pickup-ka</button><button type="button" onClick={() => void changeOrder(order, "cancel")} disabled={actionBusyId === order._id} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"><Ban className="h-4 w-4" /> Baaji dalabka</button></div>}
                        {actionError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}
                        <section aria-label={`Receipt for order ${order._id}`} className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wide text-amber-800">Order receipt</p>
                              <p className="mt-1 text-sm font-semibold text-amber-950">Receipt #{order._id}</p>
                              <p className="mt-1 text-sm text-amber-900">Amount: {order.totalPrice.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 })}</p>
                              <p className="mt-1 text-sm text-amber-900">Cash on pickup/delivery · {order.paymentStatus === "paid" ? "Paid" : "Payment due"}</p>
                              {order.paymentPaidAt && <p className="mt-1 text-xs text-amber-800">Paid {formatDateTime(order.paymentPaidAt)}</p>}
                            </div>
                            <button type="button" data-hide-in-print onClick={() => printReceipt(order._id)} className="rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-bold text-amber-950 hover:bg-amber-100">Print receipt</button>
                          </div>
                        </section>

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
                        {order.status === "completed" && (
                          <section className="mt-5 border-t border-slate-100 pt-5">
                            {reviewedOrderIds.includes(order._id) ? (
                              <p className="text-sm font-semibold text-emerald-700">Waad qiimaysay adeeggan. Mahadsanid!</p>
                            ) : reviewingOrderId === order._id ? (
                              <form onSubmit={(event) => void submitReview(event, order._id)} className="grid gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-4 sm:grid-cols-[140px_1fr_auto]">
                                <label className="text-sm font-semibold text-slate-700">Rating
                                  <select value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2">
                                    {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}
                                  </select>
                                </label>
                                <label className="text-sm font-semibold text-slate-700">Review (optional)
                                  <input maxLength={1000} value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2" />
                                </label>
                                <button type="submit" disabled={reviewBusy} className="self-end rounded-lg bg-blue-700 px-4 py-2 font-bold text-white disabled:opacity-60">{reviewBusy ? "Sending…" : "Submit review"}</button>
                                {reviewError && <p role="alert" className="text-sm text-red-700 sm:col-span-3">{reviewError}</p>}
                              </form>
                            ) : (
                              <button type="button" onClick={() => { setReviewingOrderId(order._id); setReviewError(""); }} className="rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-bold text-blue-800 hover:bg-blue-50">Rate this laundry</button>
                            )}
                          </section>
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
      {rescheduleOrder && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="reschedule-order-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wide text-blue-700">Dalab sugaya</p><h2 id="reschedule-order-title" className="mt-1 text-xl font-bold text-slate-900">Beddel waqtiga pickup-ka</h2><p className="mt-1 text-sm text-slate-500">{rescheduleOrder.serviceName}</p></div><button type="button" onClick={() => setRescheduleOrder(null)} aria-label="Close" className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100">×</button></div><form onSubmit={(event) => { event.preventDefault(); void changeOrder(rescheduleOrder, "reschedule", newPickup); }} className="mt-5 space-y-4"><label className="block text-sm font-semibold text-slate-700">Waqti cusub<input type="datetime-local" required min={toLocalDateTimeValue(new Date().toISOString())} value={newPickup} onChange={(event) => setNewPickup(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500" /></label>{actionError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}<div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setRescheduleOrder(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">Ka noqo</button><button type="submit" disabled={actionBusyId === rescheduleOrder._id} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{actionBusyId === rescheduleOrder._id ? "Waa la kaydinayaa..." : "Kaydi waqtiga"}</button></div></form></section></div>}
    </main>
  );
}
