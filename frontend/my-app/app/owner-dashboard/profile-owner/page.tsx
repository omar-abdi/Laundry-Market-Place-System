"use client";

import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  CalendarDays,
  BriefcaseBusiness,
  Hash,
  VenusAndMars,
  Globe,
  Loader2,
} from "lucide-react";
import axios from "axios";

type OwnerProfileType = {
  userId: {
    username: string;
    email: string;
    isActive: boolean;
    createdAt: string;
  };
  ownerCode: string;
  fullName: string;
  phone: string;
  email?: string;
  gender?: string;
  address: string;
  city: string;
  country: string;
  status: "active" | "inactive";
};

/* ---------- Small reusable component (outside the main component) ---------- */
function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string;
}) {
  return (
    <div className="group flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-white hover:shadow-md">
      <div className="rounded-lg bg-white p-2 shadow-sm transition group-hover:bg-blue-600">
        <Icon className="h-5 w-5 text-blue-600 transition group-hover:text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
        <p className="break-words font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ active, text }: { active: boolean; text: string }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold capitalize ${
        active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? "bg-green-500" : "bg-red-500"
        }`}
      />
      {text}
    </span>
  );
}

export default function OwnerProfile() {
  const [owner, setOwner] = useState<OwnerProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getProfile = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8000/api/owner-dashboard/profile",
          { withCredentials: true }
        );

        setOwner(response.data.owner || response.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setError(error.response?.data?.message || "Failed to load profile");
        } else {
          setError("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    getProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !owner) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-600">{error || "Profile not found"}</p>
      </div>
    );
  }

  const user = owner.userId;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* ================= Profile Header (full width, top) ================= */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-lg">
          <div className="h-36 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600" />

          <div className="px-6 pb-6">
            <div className="-mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-blue-50 shadow-md">
                  <UserRound className="h-14 w-14 text-blue-600" />
                </div>

                <div className="pb-1">
                  <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
                    {owner.fullName}
                  </h1>
                  <p className="text-sm text-slate-500">Laundry Owner</p>
                  <p className="mt-1 text-xs font-medium text-blue-600">
                    {owner.ownerCode}
                  </p>
                </div>
              </div>

              <StatusBadge
                active={owner.status === "active"}
                text={owner.status}
              />
            </div>
          </div>
        </div>

        {/* ================= Two columns: User (left) | Owner (right) ================= */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* ---------- LEFT: User Account ---------- */}
          <section className="h-fit rounded-2xl border-2 border-t-8 border-blue-200 border-t-blue-600 bg-blue-50/40 p-6 shadow-md lg:col-span-1">
            <div className="mb-6 flex items-center gap-3 border-b-2 border-blue-200 pb-4">
              <div className="rounded-xl bg-blue-100 p-3">
                <UserRound className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  User Account
                </h2>
                <p className="text-sm text-slate-500">
                  Your registered account details
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <InfoItem
                icon={UserRound}
                label="Username"
                value={user?.username}
              />
              <InfoItem icon={Mail} label="User Email" value={user?.email} />
              <InfoItem
                icon={ShieldCheck}
                label="Account Status"
                value={user?.isActive ? "Active" : "Inactive"}
              />
              <InfoItem
                icon={CalendarDays}
                label="Account Created"
                value={
                  user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : undefined
                }
              />
            </div>
          </section>

          {/* ---------- RIGHT: Owner Information ---------- */}
          <section className="rounded-2xl border-2 border-t-8 border-indigo-200 border-t-indigo-600 bg-white p-6 shadow-md lg:col-span-2">
            <div className="mb-6 flex items-center gap-3 border-b-2 border-indigo-200 pb-4">
              <div className="rounded-xl bg-indigo-100 p-3">
                <BriefcaseBusiness className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Owner Information
                </h2>
                <p className="text-sm text-slate-500">
                  Your personal and business owner details
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InfoItem icon={Hash} label="Owner Code" value={owner.ownerCode} />
              <InfoItem
                icon={UserRound}
                label="Full Name"
                value={owner.fullName}
              />
              <InfoItem icon={Phone} label="Phone Number" value={owner.phone} />
              <InfoItem icon={Mail} label="Owner Email" value={owner.email} />
              <InfoItem
                icon={VenusAndMars}
                label="Gender"
                value={owner.gender}
              />
              <InfoItem icon={MapPin} label="Address" value={owner.address} />
              <InfoItem icon={MapPin} label="City" value={owner.city} />
              <InfoItem icon={Globe} label="Country" value={owner.country} />
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Owner Account Status
                </p>
                <p className="text-xs text-slate-500">
                  Current owner profile status
                </p>
              </div>

              <StatusBadge
                active={owner.status === "active"}
                text={owner.status}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}