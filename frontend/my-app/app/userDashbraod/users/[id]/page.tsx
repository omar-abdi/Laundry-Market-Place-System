"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useUserStore } from "@/app/userStore/usermanaments";

type UserDetails = {
  _id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  isActive: boolean;
};

export default function UserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const getAllUsers = useUserStore((state) => state.getAllUsers);
  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchUser = async () => {
      setLoading(true);
      setError(null);

      let users = useUserStore.getState().users;
      if (!users.some((candidate) => candidate._id === id)) {
        await getAllUsers();
        const store = useUserStore.getState();
        if (active) {
          setError(store.error);
        }
        users = store.users;
      }

      if (active) {
        const selectedUser =
          users.find((candidate) => candidate._id === id) ?? null;
        setUser(selectedUser);
        if (!selectedUser && !useUserStore.getState().error) {
          setError("User not found.");
        }
        setLoading(false);
      }
    };

    void fetchUser();

    return () => {
      active = false;
    };
  }, [getAllUsers, id]);

  const initials = user?.username.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/70 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/userDashbraod/users/all"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m15 18-6-6 6-6M9 12h12"
            />
          </svg>
          Back to all users
        </Link>

        {loading ? (
          <section
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-900/[0.04]"
            role="status"
            aria-label="Loading user details"
          >
            <div className="h-56 animate-pulse bg-slate-900" />
            <div className="space-y-5 p-6 sm:p-8">
              <div className="h-5 w-48 animate-pulse rounded bg-slate-100" />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
              </div>
            </div>
          </section>
        ) : error ? (
          <section
            className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-lg shadow-slate-900/[0.04]"
            role="alert"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v4m0 4h.01M10.3 3.9 1.8 18.5A1.7 1.7 0 0 0 3.3 21h17.4a1.7 1.7 0 0 0 1.5-2.5L13.7 3.9a2 2 0 0 0-3.4 0Z"
                />
              </svg>
            </div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Could not load user
            </h1>
            <p className="mt-2 text-sm text-slate-500">{error}</p>
          </section>
        ) : user ? (
          <div className="space-y-6">
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-6 py-8 text-white shadow-xl shadow-slate-900/10 sm:px-9 sm:py-10">
              <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" />
              <div className="absolute -bottom-28 right-1/3 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />

              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/10 text-2xl font-bold text-white ring-1 ring-white/20 backdrop-blur">
                  {initials || "U"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-200">
                    User profile
                  </p>
                  <h1 className="mt-2 break-words text-3xl font-bold tracking-tight sm:text-4xl">
                    {user.username}
                  </h1>
                  <p className="mt-2 break-all text-sm text-slate-300 sm:text-base">
                    {user.email}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      user.isAdmin
                        ? "bg-violet-400/15 text-violet-100 ring-1 ring-violet-300/30"
                        : "bg-blue-400/15 text-blue-100 ring-1 ring-blue-300/30"
                    }`}
                  >
                    {user.isAdmin ? "Administrator" : "Customer"}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      user.isActive
                        ? "bg-emerald-400/15 text-emerald-100 ring-1 ring-emerald-300/30"
                        : "bg-slate-400/15 text-slate-200 ring-1 ring-slate-300/30"
                    }`}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-900/[0.04] sm:p-8">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                  Account information
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Profile details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Information associated with this account.
                </p>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Full name
                  </dt>
                  <dd className="mt-2 break-words font-semibold text-slate-900">
                    {user.username}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Email address
                  </dt>
                  <dd className="mt-2 break-all font-semibold text-slate-900">
                    {user.email}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Account type
                  </dt>
                  <dd className="mt-2 font-semibold text-slate-900">
                    {user.isAdmin ? "Administrator" : "Customer"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Account status
                  </dt>
                  <dd className="mt-2 font-semibold text-slate-900">
                    {user.isActive ? "Active" : "Inactive"}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  User ID
                </dt>
                <dd className="mt-2 break-all font-mono text-sm text-slate-700">
                  {user._id}
                </dd>
              </div>
            </section>
          </div>
        ) : (
          <section className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-lg shadow-slate-900/[0.04]">
            <h1 className="text-xl font-bold text-slate-900">User not found</h1>
            <p className="mt-2 text-sm text-slate-500">
              This account may have been removed or is unavailable.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
