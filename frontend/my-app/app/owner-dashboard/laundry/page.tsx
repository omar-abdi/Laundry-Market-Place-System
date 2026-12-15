
"use client";

import { useEffect, useState } from "react";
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

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={35} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-600">
        {error}
      </div>
    );
  }

  if (!laundry) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <Shirt className="mx-auto text-slate-400" size={40} />
        <h2 className="mt-3 font-semibold text-slate-800">
          No Laundry Found
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Your laundry information is not available.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          My Laundry
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View your laundry business information.
        </p>
      </div>

      {/* Laundry Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="h-36 bg-gradient-to-r from-blue-700 to-blue-500" />

        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-blue-50 shadow-sm">
              {laundry.avatar ? (
                <img
                  src={laundry.avatar}
                  alt={laundry.laundryName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Shirt size={42} className="text-blue-600" />
              )}
            </div>

            <span
              className={`mb-2 rounded-full px-4 py-2 text-xs font-semibold ${
                laundry.status === "active"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {laundry.status}
            </span>
          </div>

          <div className="mt-4">
            <h2 className="text-2xl font-bold text-slate-900">
              {laundry.laundryName}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={17} />
              {laundry.address}
            </p>
          </div>

          <div className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="mb-5 font-bold text-slate-800">
              Laundry Information
            </h3>

            <div className="grid gap-6 sm:grid-cols-2">

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Shirt size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Laundry Name</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {laundry.laundryName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Phone Number</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {laundry.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Email Address</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {laundry.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Registered Date</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {new Date(laundry.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:col-span-2">
                <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                  <UserRound size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Description</p>
                  <p className="mt-1 text-sm text-slate-700">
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
