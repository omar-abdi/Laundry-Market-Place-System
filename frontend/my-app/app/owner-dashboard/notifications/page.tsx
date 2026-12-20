"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Bell, Check, ClipboardList, Loader2, RefreshCw } from "lucide-react";

type OwnerNotification = {
  _id: string;
  title: string;
  message: string;
  readAt?: string | null;
  createdAt: string;
};

type NotificationsResponse = {
  notifications: OwnerNotification[];
  unreadCount: number;
};

export default function OwnerNotificationsPage() {
  const [notifications, setNotifications] = useState<OwnerNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loadNotifications = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const response = await axios.get<NotificationsResponse>(
        "http://localhost:8000/api/owner-dashboard/notifications",
        { withCredentials: true }
      );
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Ogeysiisyada lama soo qaadi karin."
        : "Ogeysiisyada lama soo qaadi karin.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications(true);
    const intervalId = window.setInterval(() => void loadNotifications(), 15000);
    return () => window.clearInterval(intervalId);
  }, [loadNotifications]);

  async function markAsRead(notificationId: string) {
    setUpdatingId(notificationId);
    try {
      await axios.patch(
        `http://localhost:8000/api/owner-dashboard/notifications/${notificationId}/read`,
        {},
        { withCredentials: true }
      );
      await loadNotifications();
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Ogeysiiska lama cusboonaysiin."
        : "Ogeysiiska lama cusboonaysiin.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 pb-10">
      <header className="flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-sky-950 to-blue-800 px-6 py-7 text-white shadow-lg sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Owner portal</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-extrabold"><Bell className="h-7 w-7" /> Notifications</h1>
          <p className="mt-2 text-sm text-blue-100">Waxaad halkan ka arki doontaa dalabyada cusub ee laundry-gaaga.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold">{unreadCount} cusub</span>
          <button type="button" onClick={() => void loadNotifications(true)} disabled={loading} aria-label="Refresh notifications" className="rounded-xl border border-white/20 p-3 hover:bg-white/10 disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </button>
        </div>
      </header>
hhaa 
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white"><Loader2 className="h-8 w-8 animate-spin text-blue-700" aria-label="Loading notifications" /></div>
      ) : notifications.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <Bell className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-4 font-bold text-slate-900">Weli ogeysiis ma jiro</h2>
          <p className="mt-2 text-sm text-slate-500">Marka macmiil cusub dalab diro, ogeysiiskiisu halkan ayuu ka muuqan doonaa.</p>
        </section>
      ) : (
        <section aria-label="Owner notifications" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {notifications.map((notification) => {
              const isUnread = !notification.readAt;
              return (
                <li key={notification._id} className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${isUnread ? "bg-blue-50/50" : "bg-white"}`}>
                  <div className="flex min-w-0 items-start gap-4">
                    <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isUnread ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-500"}`}><Bell className="h-5 w-5" /></span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-slate-900">{notification.title}</h2>{isUnread && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">Cusub</span>}</div>
                      <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                      <time className="mt-2 block text-xs text-slate-400" dateTime={notification.createdAt}>{new Date(notification.createdAt).toLocaleString()}</time>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 pl-14 sm:pl-0">
                    {isUnread && <button type="button" onClick={() => void markAsRead(notification._id)} disabled={updatingId === notification._id} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-800 disabled:opacity-60">{updatingId === notification._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Akhri</button>}
                    <Link href="/owner-dashboard/orders" className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-800"><ClipboardList className="h-4 w-4" /> Dalabka</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}
