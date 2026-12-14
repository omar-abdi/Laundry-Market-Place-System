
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

export default function OwnerProfile() {
  const [owner, setOwner] = useState<OwnerProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getProfile = async () => {
      try {
        const response = await fetch(
          "http://localhost:8000/api/owner-dashboard/profile",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile");
        }

        setOwner(data.owner || data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong"
        );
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
        <p className="font-medium text-red-600">
          {error || "Profile not found"}
        </p>
      </div>
    );
  }

  const user = owner.userId;

  const InfoItem = ({
    icon: Icon,
    label,
    value,
  }: {
    icon: React.ElementType;
    label: string;
    value?: string;
  }) => (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
      <div className="rounded-lg bg-white p-2 shadow-sm">
        <Icon className="h-5 w-5 text-blue-600" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="break-words font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Profile Header */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="h-32 bg-gradient-to-r from-blue-700 to-indigo-600" />

          <div className="px-6 pb-6">
            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-50 shadow-sm">
                  <UserRound className="h-12 w-12 text-blue-600" />
                </div>

                <div className="pb-1">
                  <h1 className="text-2xl font-bold text-slate-900">
                    {owner.fullName}
                  </h1>
                  <p className="text-sm text-slate-500">
                    Laundry Owner
                  </p>
                </div>
              </div>

              <span className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
                owner.status === "active"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}>
                {owner.status}
              </span>
            </div>
          </div>
        </div>

        {/* User Account */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3">
              <UserRound className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                User Account Information
              </h2>
              <p className="text-sm text-slate-500">
                Your registered account details
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <InfoItem icon={UserRound} label="Username" value={user?.username} />
            <InfoItem icon={Mail} label="User Email" value={user?.email} />
            <InfoItem
              icon={ShieldCheck}
              label="Account Status"
              value={user?.isActive ? "Active" : "Inactive"}
            />
            <InfoItem
              icon={CalendarDays}
              label="Account Created"
              value={user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : undefined}
            />
          </div>
        </section>

        {/* Owner Information */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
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
            <InfoItem icon={UserRound} label="Full Name" value={owner.fullName} />
            <InfoItem icon={Phone} label="Phone Number" value={owner.phone} />
            <InfoItem icon={Mail} label="Owner Email" value={owner.email} />
            <InfoItem icon={VenusAndMars} label="Gender" value={owner.gender} />
            <InfoItem icon={MapPin} label="Address" value={owner.address} />
            <InfoItem icon={MapPin} label="City" value={owner.city} />
            <InfoItem icon={Globe} label="Country" value={owner.country} />
          </div>

          <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 p-4">
            <div>
              <p className="text-sm font-medium text-slate-700">
                Owner Account Status
              </p>
              <p className="text-xs text-slate-500">
                Current owner profile status
              </p>
            </div>

            <span className={`rounded-full px-4 py-2 text-sm font-semibold ${
              owner.status === "active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}>
              {owner.status}
            </span>
          </div>
        </section>

      </div>
    </div>
  );
}
