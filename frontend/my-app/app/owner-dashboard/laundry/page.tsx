
"use client";

import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import {
  Shirt,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  UserRound,
  CheckCircle2,
  Loader2,
} from "lucide-react";

type LaundryType = {
  _id: string;
  laundryName: string;
  phone: string;
  email: string;
  address: string;
  description?: string;
  avatar?: string;
  status: "active" | "inactive";
  createdAt: string;
};

export default function MyLaundry() {
  const [laundry, setLaundry] = useState<LaundryType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const getMyLaundry = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8000/api/owner-dashboard/laundry",
          {
            withCredentials: true,
          }
        );

        setLaundry(response.data.laundry || response.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setError(
            error.response?.data?.message || "Failed to load laundry"
          );
        } else {
          setError("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    getMyLaundry();
  }, []);

  const saveLaundry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!laundry) return;
    setSaving(true);
    setError("");
    setNotice("");
    const formData = new FormData(event.currentTarget);
    try {
      const response = await axios.patch(
        "http://localhost:8000/api/owner-dashboard/laundry",
        Object.fromEntries(formData.entries()),
        { withCredentials: true }
      );
      setLaundry(response.data.laundry);
      setEditing(false);
      setNotice("Laundry information updated successfully.");
    } catch (error) {
      setError(axios.isAxiosError(error)
        ? error.response?.data?.message || "Failed to update laundry"
        : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center rounded-3xl bg-slate-50">
        <Loader2 className="animate-spin text-sky-900" size={36} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
        {error}
      </div>
    );
  }

  if (!laundry) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-sky-900 shadow-sm">
          <Shirt size={32} />
        </span>
        <h2 className="mt-5 text-xl font-bold text-sky-900">
          No Laundry Found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
          Your laundry information is not available.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Business overview</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-sky-900 sm:text-4xl">
          My Laundry
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          Review your laundry business details and contact information.
        </p>
      </div>

      {notice && <p className="rounded-xl bg-green-50 p-3 text-sm font-medium text-green-700">{notice}</p>}
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

      {editing && (
        <form onSubmit={saveLaundry} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
          {([
            ["laundryName", "Laundry name"], ["phone", "Phone"], ["email", "Email"],
            ["address", "Address"], ["avatar", "Image URL"],
          ] as const).map(([name, label]) => (
            <label key={name} className="grid gap-1.5 text-sm font-semibold text-slate-700">
              {label}
              <input name={name} defaultValue={laundry[name] || ""} required={name !== "avatar"}
                className="rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-sky-700" />
            </label>
          ))}
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
            Description
            <textarea name="description" defaultValue={laundry.description || ""} rows={3}
              className="rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-sky-700" />
          </label>
          <div className="flex gap-3 sm:col-span-2">
            <button disabled={saving} className="rounded-xl bg-sky-900 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60">
              {saving ? "Saving…" : "Save changes"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700">Cancel</button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/60">
        <div className="relative overflow-hidden bg-sky-900 px-6 pb-16 pt-8 sm:px-9 sm:pt-10">
          <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-16 h-44 w-44 rounded-full border border-white/10" />
          <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-slate-50/70">Laundry profile</p>
          <h2 className="relative mt-2 max-w-2xl text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            {laundry.laundryName}
          </h2>
        </div>

        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4 sm:px-3">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-slate-50 shadow-md sm:h-28 sm:w-28">
              {laundry.avatar ? (
                <img
                  src={laundry.avatar}
                  alt={laundry.laundryName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Shirt size={42} className="text-sky-900" />
              )}
            </div>

            <span
              className={`mb-2 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold capitalize ${
                laundry.status === "active"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              <CheckCircle2 size={15} />
              {laundry.status}
            </span>
            {!editing && <button onClick={() => setEditing(true)} className="mb-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-sky-900 shadow-sm ring-1 ring-slate-200">Edit laundry</button>}
          </div>

          <div className="mt-5 sm:px-3">
            <h2 className="text-2xl font-extrabold tracking-tight text-sky-900 sm:text-3xl">
              {laundry.laundryName}
            </h2>
            <p className="mt-3 flex items-start gap-2.5 text-sm leading-6 text-slate-600 sm:text-base">
              <MapPin size={19} className="mt-0.5 shrink-0 text-sky-900" />
              {laundry.address}
            </p>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-7 sm:mx-3">
            <h3 className="text-lg font-bold text-sky-900 sm:text-xl">
              Laundry Information
            </h3>
            <p className="mt-1 text-sm text-slate-500">Your registered business information at a glance.</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">

              <div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-4 sm:p-5">
                <div className="rounded-xl bg-white p-3 text-sky-900 shadow-sm">
                  <Shirt size={21} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Laundry Name</p>
                  <p className="mt-1.5 break-words text-base font-bold text-sky-900">
                    {laundry.laundryName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-4 sm:p-5">
                <div className="rounded-xl bg-white p-3 text-sky-900 shadow-sm">
                  <Phone size={21} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Phone Number</p>
                  <p className="mt-1.5 break-words text-base font-bold text-sky-900">
                    {laundry.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-4 sm:p-5">
                <div className="rounded-xl bg-white p-3 text-sky-900 shadow-sm">
                  <Mail size={21} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email Address</p>
                  <p className="mt-1.5 break-all text-base font-bold text-sky-900">
                    {laundry.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-4 sm:p-5">
                <div className="rounded-xl bg-white p-3 text-sky-900 shadow-sm">
                  <CalendarDays size={21} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Registered Date</p>
                  <p className="mt-1.5 text-base font-bold text-sky-900">
                    {new Date(laundry.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-4 sm:col-span-2 sm:p-5">
                <div className="rounded-xl bg-white p-3 text-sky-900 shadow-sm">
                  <UserRound size={21} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Description</p>
                  <p className="mt-1.5 text-sm leading-6 text-slate-700 sm:text-base">
                    {laundry.description || "No description available"}
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
