"use client";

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
        user.Name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
    );
  }, [search, users]);

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-600">Administration</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              All users
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Review and search registered LaundryMarket accounts.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total users
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {loading && users.length === 0 ? "—" : users.length}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="font-semibold text-slate-900">User directory</h2>
              <p className="mt-1 text-sm text-slate-500">
                {search.trim()
                  ? `${filteredUsers.length} matching users`
                  : `${users.length} registered users`}
              </p>
            </div>

            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Search users</span>
              <svg
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                aria-hidden="true"
              >
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path
                  strokeLinecap="round"
                  d="m16 16 4.5 4.5"
                />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="m-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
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
              className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-slate-500"
              role="status"
            >
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  <circle cx="9" cy="8" r="3.5" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 20v-1.5a6 6 0 0 1 12 0V20M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14a5 5 0 0 1 3 4.5V20"
                  />
                </svg>
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">
                {search.trim() ? "No matching users" : "No users found"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {search.trim()
                  ? "Try another name or email address."
                  : "Registered users will appear here."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-4 font-semibold">
                      User
                    </th>
                    <th scope="col" className="px-6 py-4 font-semibold">
                      Email
                    </th>
                    <th scope="col" className="px-6 py-4 font-semibold">
                      Account type
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                            {user.Name.trim().charAt(0).toUpperCase() || "U"}
                          </div>
                          <span className="font-medium text-slate-900">
                            {user.Name}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {user.email}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            user.isAdmin
                              ? "bg-indigo-50 text-indigo-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {user.isAdmin ? "Admin" : "Customer"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
