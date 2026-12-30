
"use client";

import axios from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Loader2,
  RefreshCw,
  Search,
  Clock3,
  CheckCircle2,
  Package,
  Shirt,
  UserRound,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  ArrowRight,
  XCircle,
  Truck,
  FileText,
} from "lucide-react";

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
  currency?: "USD";
  paymentMethod?: "cash";
  paymentStatus?: "unpaid" | "paid";
  paymentPaidAt?: string;
  scheduledAt: string;
  createdAt: string;
  notes?: string;
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  status:
    | "pending"
    | "accepted"
    | "in_progress"
    | "ready"
    | "completed"
    | "cancelled";
};

type OrderStatus = OwnerOrder["status"];
type EmployeeOption = { _id: string; fullName: string; status: "active" | "inactive" };

const nextStatuses: Record<
  OrderStatus,
  { value: OrderStatus; label: string }[]
> = {
  pending: [
    { value: "accepted", label: "Accept Order" },
    { value: "cancelled", label: "Cancel Order" },
  ],
  accepted: [
    { value: "in_progress", label: "Start Processing" },
    { value: "cancelled", label: "Cancel Order" },
  ],
  in_progress: [{ value: "ready", label: "Mark as Ready" }],
  ready: [{ value: "completed", label: "Complete Order" }],
  completed: [],
  cancelled: [],
};

const statusInfo: Record<
  OrderStatus,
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

const priceUnit: Record<OwnerOrder["priceType"], string> = {
  per_item: "per item",
  per_kg: "per kg",
  fixed: "fixed price",
};

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Mogadishu",
  }).format(date);
};

const formatAmount = (amount: number) =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

export default function OwnerOrdersPage() {
  const [orders, setOrders] = useState<OwnerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [assigningOrderId, setAssigningOrderId] = useState<string | null>(null);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get<{ orders: OwnerOrder[] }>(
        "/api/orders/owner",
        { withCredentials: true }
      );

      setOrders(response.data.orders || []);
    } catch (requestError: unknown) {
      setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message ||
              "Could not load customer orders."
          : "Could not load customer orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    // Owner-ka wuxuu ka helaa liiska shaqaalaha endpoint-ka uu hore ugu isticmaalo dashboard-ka.
    axios.get<{ employees: EmployeeOption[] }>("/api/employees", { withCredentials: true })
      .then((response) => setEmployees(response.data.employees.filter((employee) => employee.status === "active")))
      .catch(() => setEmployees([]));
  }, []);

  async function assignEmployee(orderId: string, employeeId: string) {
    if (!employeeId) return;
    setAssigningOrderId(orderId);
    setError("");
    try {
      const response = await axios.patch<{ order: OwnerOrder }>(
        `/api/orders/${orderId}/employee`,
        { employeeId },
        { withCredentials: true }
      );
      setOrders((currentOrders) => currentOrders.map((order) => order._id === orderId ? response.data.order : order));
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Shaqaalaha looma xilsaarin order-kan." : "Shaqaalaha looma xilsaarin order-kan.");
    } finally {
      setAssigningOrderId(null);
    }
  }

  async function changeStatus(
    orderId: string,
    status: OwnerOrder["status"]
  ) {
    setUpdatingOrderId(orderId);
    setError("");

    try {
      const response = await axios.patch<{ order: OwnerOrder }>(
        `/api/orders/${orderId}/status`,
        { status },
        { withCredentials: true }
      );

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      );
    } catch (requestError: unknown) {
      setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message ||
              "Could not update order status."
          : "Could not update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function markCashPaid(orderId: string) {
    setPayingOrderId(orderId);
    setError("");
    try {
      const response = await axios.patch<{ order: OwnerOrder }>(
        `/api/orders/${orderId}/payment`,
        {},
        { withCredentials: true }
      );
      setOrders((current) => current.map((order) => order._id === orderId ? response.data.order : order));
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Lacag-bixinta lama diiwaangelin."
        : "Lacag-bixinta lama diiwaangelin.");
    } finally {
      setPayingOrderId(null);
    }
  }

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;
  const processingOrders = orders.filter(
    (order) =>
      order.status === "accepted" || order.status === "in_progress"
  ).length;
  const completedOrders = orders.filter(
    (order) => order.status === "completed"
  ).length;

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        order.customerName.toLowerCase().includes(searchText) ||
        order._id.toLowerCase().includes(searchText) ||
        order.serviceName.toLowerCase().includes(searchText);

      const matchesStatus =
        filterStatus === "all" || order.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, filterStatus]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <header className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-700 to-indigo-900 p-7 text-white shadow-xl shadow-blue-900/10 sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-sm font-bold uppercase tracking-wider text-blue-100">
                <ClipboardList size={14} />
                Owner Workspace
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                Customer Orders
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg">
                Manage customer bookings, review order details and track every
                stage of your laundry service.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadOrders()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-base font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh Orders
            </button>
          </div>

          <div className="mt-8 flex flex-wrap gap-5 border-t border-white/15 pt-6 text-base text-blue-100">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} />
              Order Management
            </span>
            <span className="flex items-center gap-2">
              <Truck size={16} />
              Service Tracking
            </span>
          </div>
        </header>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-base font-medium text-red-700"
          >
            <XCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Summary Cards */}
        {!loading && (
          <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Orders",
                value: totalOrders,
                icon: ClipboardList,
                color: "bg-blue-50 text-blue-600",
              },
              {
                label: "Pending Orders",
                value: pendingOrders,
                icon: Clock3,
                color: "bg-amber-50 text-amber-600",
              },
              {
                label: "In Progress",
                value: processingOrders,
                icon: Package,
                color: "bg-indigo-50 text-indigo-600",
              },
              {
                label: "Completed",
                value: completedOrders,
                icon: CheckCircle2,
                color: "bg-emerald-50 text-emerald-600",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-base font-medium text-slate-500">
                        {item.label}
                      </p>
                      <p className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">
                        {item.value}
                      </p>
                    </div>

                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Search and Filters */}
        <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                All Customer Orders
              </h2>
              <p className="mt-1.5 text-base text-slate-500">
                Search and filter your laundry bookings.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative sm:min-w-64">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search customer or order..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="in_progress">In Progress</option>
                <option value="ready">Ready</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </section>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-3xl border border-slate-200 bg-white">
            <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
            <p className="text-base font-medium text-slate-500">
              Loading customer orders...
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          /* Empty State */
          <section className="rounded-3xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <ClipboardList size={30} />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-slate-900">
              {orders.length === 0
                ? "No customer orders yet"
                : "No matching orders"}
            </h2>

            <p className="mx-auto mt-3 max-w-md text-base leading-7 text-slate-500">
              {orders.length === 0
                ? "New bookings from your customers will appear here."
                : "Try changing your search or selecting another status."}
            </p>

            {orders.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilterStatus("all");
                }}
                className="mt-6 rounded-xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white transition hover:bg-blue-700"
              >
                Clear Filters
              </button>
            )}
          </section>
        ) : (
          /* Orders List */
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-base text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-900">
                  {filteredOrders.length}
                </span>{" "}
                of {orders.length} orders
              </p>
            </div>

            {filteredOrders.map((order) => {
              const status = statusInfo[order.status];
              const actions = nextStatuses[order.status];

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Order Header */}
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Shirt size={27} />
                      </div>

                      <div className="min-w-0">
                        <p className="break-all text-sm font-semibold text-slate-400">
                          ORDER #{order._id}
                        </p>
                        <h3 className="mt-1.5 text-2xl font-bold text-slate-900">
                          {order.serviceName}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ring-1 ${status.color}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${status.dot}`} />
                        {status.label}
                      </span>

                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-right shadow-sm sm:px-5 sm:py-3">
                        <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Order Total Price </p>
                        <p className="text-4xl font-black leading-tight text-emerald-900 sm:text-5xl">
                          {formatAmount(order.totalPrice)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 sm:p-7">
                    <div className="grid gap-5 lg:grid-cols-3">

                      {/* Customer */}
                      <div className="rounded-xl bg-slate-50 p-5 sm:p-6">
                        <div className="mb-4 flex items-center gap-2">
                          <UserRound size={19} className="text-blue-600" />
                          <h4 className="text-base font-bold text-slate-800">
                            Customer Details
                          </h4>
                        </div>

                        <p className="text-lg font-bold text-slate-900">
                          {order.customerName}
                        </p>

                        <a
                          href={`mailto:${order.customerEmail}`}
                          className="mt-4 flex items-center gap-2 break-all text-base text-slate-600 transition hover:text-blue-600"
                        >
                          <Mail size={15} className="shrink-0" />
                          {order.customerEmail}
                        </a>

                        <a
                          href={`tel:${order.customerPhone}`}
                          className="mt-3 flex items-center gap-2 text-base text-slate-600 transition hover:text-blue-600"
                        >
                          <Phone size={15} className="shrink-0" />
                          {order.customerPhone}
                        </a>
                      </div>

                      {/* Pickup Details */}
                      <div className="rounded-xl bg-slate-50 p-5 sm:p-6">
                        <div className="mb-4 flex items-center gap-2">
                          <Truck size={19} className="text-blue-600" />
                          <h4 className="text-base font-bold text-slate-800">
                            Pickup Details
                          </h4>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin
                            size={16}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <p className="text-base font-medium leading-7 text-slate-800">
                            {order.deliveryAddress}
                          </p>
                        </div>

                        <div className="mt-5 flex items-start gap-3">
                          <CalendarDays
                            size={16}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <div>
                            <p className="text-sm font-medium text-slate-500">
                              Scheduled Pickup
                            </p>
                            <p className="mt-1.5 text-base font-semibold text-slate-800">
                              {formatDate(order.scheduledAt)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Order Information */}
                      <div className="rounded-xl bg-slate-50 p-5 sm:p-6">
                        <div className="mb-4 flex items-center gap-2">
                          <Package size={19} className="text-blue-600" />
                          <h4 className="text-base font-bold text-slate-800">
                            Order Information
                          </h4>
                        </div>

                        <div className="space-y-4">
                          <div className="rounded-xl border border-blue-100 bg-white p-4">
                            <label htmlFor={`employee-${order._id}`} className="block text-sm font-bold text-slate-700">Shaqaalaha loo xilsaaray</label>
                            {order.assignedEmployeeName && <p className="mt-1 text-sm text-emerald-700">Qofka hadda haya: <span className="font-bold">{order.assignedEmployeeName}</span></p>}
                            <select id={`employee-${order._id}`} value={order.assignedEmployeeId || ""} onChange={(event) => void assignEmployee(order._id, event.target.value)} disabled={assigningOrderId === order._id || employees.length === 0 || order.status === "completed" || order.status === "cancelled"} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 disabled:bg-slate-100">
                              <option value="">{employees.length ? "Dooro shaqaale" : "Shaqaale firfircoon lama hayo"}</option>
                              {employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.fullName}</option>)}
                            </select>
                            {assigningOrderId === order._id && <p role="status" className="mt-1 text-xs text-slate-500">Shaqaalaha waa la xilsaarayaa…</p>}
                          </div>

                          <div className="flex justify-between gap-3 text-base">
                            <span className="text-slate-500">Quantity</span>
                            <span className="font-semibold text-slate-800">
                              {order.quantity} {priceUnit[order.priceType]}
                            </span>
                          </div>

                          <div className="flex justify-between gap-3 text-base">
                            <span className="text-slate-500">Unit Price</span>
                            <span className="font-semibold text-slate-800">
                              {formatAmount(order.price)} /{" "}
                              {priceUnit[order.priceType]}
                            </span>
                          </div>

                          <div className="flex justify-between gap-3 text-base">
                            <span className="text-slate-500">Placed</span>
                            <span className="text-right font-semibold text-slate-800">
                              {formatDate(order.createdAt)}
                            </span>
                          </div>
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
                            <p className="font-bold text-amber-950">Cash · USD</p>
                            <p className="mt-1 text-amber-800">Payment: {order.paymentStatus === "paid" ? "Paid" : "Due"}</p>
                            {(order.status === "ready" || order.status === "completed") && order.paymentStatus !== "paid" && (
                              <button type="button" onClick={() => void markCashPaid(order._id)} disabled={payingOrderId === order._id} className="mt-3 w-full rounded-lg bg-amber-900 px-3 py-2 font-bold text-white disabled:opacity-60">
                                {payingOrderId === order._id ? "Saving…" : "Mark cash as paid"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Customer Note */}
                    {order.notes && (
                      <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-5">
                        <FileText
                          size={18}
                          className="mt-0.5 shrink-0 text-blue-600"
                        />
                        <div>
                          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
                            Customer Instructions
                          </p>
                          <p className="mt-2 text-base leading-7 text-slate-700">
                            {order.notes}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Status Actions */}
                  <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                    <div className="flex items-center gap-2 text-base text-slate-500">
                      <Clock3 size={16} />
                      <span>Order status: </span>
                      <span className="font-bold text-slate-800">
                        {status.label}
                      </span>
                    </div>

                    {actions.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {actions.map((action) => {
                          const isCancel = action.value === "cancelled";

                          return (
                            <button
                              key={action.value}
                              type="button"
                              onClick={() =>
                                void changeStatus(order._id, action.value)
                              }
                              disabled={updatingOrderId === order._id}
                              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                isCancel
                                  ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                                  : "bg-blue-600 text-white shadow-sm hover:bg-blue-700"
                              }`}
                            >
                              {updatingOrderId === order._id ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : isCancel ? (
                                <XCircle size={16} />
                              ) : (
                                <ArrowRight size={16} />
                              )}

                              {updatingOrderId === order._id
                                ? "Updating..."
                                : action.label}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-base font-semibold text-slate-500">
                        {order.status === "completed"
                          ? "This order is completed."
                          : "This order is cancelled."}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
