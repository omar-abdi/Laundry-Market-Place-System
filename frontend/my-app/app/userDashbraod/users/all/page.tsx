"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useUserStore } from "@/app/userStore/usermanaments";

export default function AllUsersPage() {
  const users = useUserStore((state) => state.users);
  const loading = useUserStore((state) => state.loading);
  const error = useUserStore((state) => state.error);
  const getAllUsers = useUserStore((state) => state.getAllUsers);
  const [search, setSearch] = useState("");

  useEffect(() => {
    void getAllUsers();
  }, [getAllUsers]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;

    return users.filter(
      (user) =>
        (typeof user.username === "string" && user.username.toLowerCase().includes(query)) ||
        (typeof user.email === "string" && user.email.toLowerCase().includes(query))
    );
  }, [search, users]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/70 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="relative mb-8 overflow-hidden rounded-3xl bg-slate-950 px-6 py-8 text-white shadow-xl shadow-slate-900/10 sm:px-9 sm:py-10">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-200">
                Administration
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                All Users
              </h1>
              <p className="mt-3 text-sm text-slate-300 sm:text-base">
                Search accounts and view user details.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-300">
                Total users
              </p>
              <p className="mt-1 text-2xl font-bold">
                {loading && users.length === 0 ? "—" : users.length}
              </p>
            </div>
          </div>
        </header>

        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 shadow-lg shadow-slate-900/[0.04]">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <h2 className="font-semibold text-slate-900">User directory</h2>
              <p className="mt-1 text-sm text-slate-500">
                {search.trim()
                  ? `${filteredUsers.length} matching users`
                  : `${users.length} registered users`}
              </p>
            </div>
            <label className="relative block w-full sm:max-w-sm">
              <span className="sr-only">Search users by name or email</span>
              <svg
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path strokeLinecap="round" d="m16 16 4.5 4.5" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="mx-5 mt-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-7 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void getAllUsers()}
                disabled={loading}
                className="font-semibold text-red-800 underline underline-offset-2 disabled:opacity-60"
              >
                Try again
              </button>
            </div>
          )}

          {loading && users.length === 0 ? (
            <div
              className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-3"
              role="status"
              aria-label="Loading users"
            >
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-slate-100 p-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-2/3 rounded bg-slate-100" />
                      <div className="h-3 w-full rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="mt-6 h-10 rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                {search.trim() ? "No matching users" : "No users found"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {search.trim()
                  ? "Try another name or email address."
                  : "Registered users will appear here."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-3">
              {filteredUsers.map((user) => {
                const displayName = typeof user.username === "string" && user.username.trim()
                  ? user.username.trim()
                  : typeof user.email === "string" ? user.email.split("@")[0] || "User" : "User";
                const initials = displayName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part.charAt(0).toUpperCase())
                  .join("");

                return (
                  <article
                    key={user._id}
                    className="group rounded-2xl border border-slate-200/80 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/[0.07]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 text-sm font-bold text-blue-800 ring-1 ring-blue-200/70">
                        {initials || "U"}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-slate-900">
                          {displayName}
                        </h3>
                        <p className="mt-1 truncate text-sm text-slate-500">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          user.isAdmin
                            ? "bg-violet-50 text-violet-700 ring-1 ring-violet-200"
                            : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                        }`}
                      >
                        {user.isAdmin ? "Admin" : "Customer"}
                      </span>
                      <span className="text-xs text-slate-500">
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <Link
                      href={`/userDashbraod/users/${user._id}`}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100"
                    >
                      View User
                      <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
