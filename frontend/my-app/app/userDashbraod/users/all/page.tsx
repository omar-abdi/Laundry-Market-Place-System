"use client";

import Link from "next/link";
import axios from "axios";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { useUserStore, type ManagedUser } from "@/app/userStore/usermanaments";

type UserForm = { username: string; email: string; phone: string; address: string; isActive: boolean };
const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500";

function getUserActionError(error: unknown, action: "update" | "delete") {
  const fallback = action === "update" ? "User-ka lama cusboonaysiin." : "User-ka lama tirtirin.";
  if (!axios.isAxiosError(error)) return fallback;
  const responseMessage = error.response?.data?.message;
  if (typeof responseMessage === "string") return responseMessage;
  if (!error.response) return "Backend-ka lama gaari karo. Hubi inuu socdo, kadibna mar kale isku day.";
  if (error.response.status === 404) return "Route-ka update/delete lama helin. Dib u bilow backend-ka si routes-ka cusub u shaqeeyaan.";
  if (error.response.status === 401) return "Login-ka admin-ka wuu dhacay. Mar kale gal.";
  if (error.response.status === 403) return "Admin access ayaa loo baahan yahay.";
  return `${fallback} (HTTP ${error.response.status})`;
}

export default function AllUsersPage() {
  const users = useUserStore((state) => state.users);
  const loading = useUserStore((state) => state.loading);
  const error = useUserStore((state) => state.error);
  const getAllUsers = useUserStore((state) => state.getAllUsers);
  const updateUser = useUserStore((state) => state.updateUser);
  const deleteUser = useUserStore((state) => state.deleteUser);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [form, setForm] = useState<UserForm | null>(null);
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  function startEditing(user: ManagedUser) {
    setEditing(user);
    setForm({ username: user.username, email: user.email, phone: user.phone || "", address: user.address || "", isActive: user.isActive });
    setActionError("");
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !form) return;
    setSaving(true); setActionError("");
    try {
      await updateUser(editing._id, form);
      setEditing(null); setForm(null);
    } catch (requestError: unknown) {
      setActionError(getUserActionError(requestError, "update"));
    } finally { setSaving(false); }
  }

  async function handleDelete(user: ManagedUser) {
    if (!window.confirm(`Ma hubtaa inaad tirtirayso ${user.username}?`)) return;
    setDeletingId(user._id); setActionError("");
    try { await deleteUser(user._id); }
    catch (requestError: unknown) { setActionError(getUserActionError(requestError, "delete")); }
    finally { setDeletingId(""); }
  }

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
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-4 font-semibold">User</th>
                    <th scope="col" className="px-6 py-4 font-semibold">Email</th>
                    <th scope="col" className="px-6 py-4 font-semibold">Role</th>
                    <th scope="col" className="px-6 py-4 font-semibold">Status</th>
                    <th scope="col" className="px-6 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => {
                const displayName = typeof user.username === "string" && user.username.trim()
                  ? user.username.trim()
                  : typeof user.email === "string" ? user.email.split("@")[0] || "User" : "User";

                return (
                  <tr
                    key={user._id}
                    className="transition hover:bg-blue-50/50"
                  >
                    <th scope="row" className="px-6 py-4 font-semibold text-slate-900">
                      <div className="flex items-center gap-3">
                        {user.avatar ? <img src={user.avatar} alt={`${displayName} avatar`} className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover" /> : <span className="block h-10 w-10 shrink-0 rounded-full bg-slate-100" aria-hidden="true" />}
                        <span className="whitespace-nowrap">{displayName}</span>
                      </div>
                    </th>
                    <td className="px-6 py-4 text-slate-600">{user.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          user.isAdmin
                            ? "bg-violet-50 text-violet-700 ring-1 ring-violet-200"
                            : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                        }`}
                      >
                        {user.isAdmin ? "Admin" : "Customer"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-500">
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/userDashbraod/users/${user._id}`} className="rounded-lg px-2 py-2 font-semibold text-blue-700 hover:bg-blue-50">View</Link>
                        <button type="button" onClick={() => startEditing(user)} aria-label={`Update ${displayName}`} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-blue-700"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => void handleDelete(user)} disabled={deletingId === user._id} aria-label={`Delete ${displayName}`} className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
                </tbody>
              </table>
            </div>
          )}
          {actionError && <p role="alert" className="mx-5 mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:mx-7">{actionError}</p>}
        </section>
        {editing && form && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="edit-user-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"><header className="flex items-center justify-between border-b border-slate-100 p-5"><div><p className="text-xs font-bold uppercase tracking-wide text-blue-700">Administration</p><h2 id="edit-user-title" className="mt-1 text-xl font-bold text-slate-900">Update user</h2></div><button type="button" onClick={() => { setEditing(null); setForm(null); }} disabled={saving} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"><X className="h-5 w-5" /></button></header><form onSubmit={handleUpdate} className="space-y-4 p-5"><label className="block text-sm font-semibold text-slate-700">Name<input required maxLength={100} value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} className={inputClass} /></label><label className="block text-sm font-semibold text-slate-700">Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} /></label><label className="block text-sm font-semibold text-slate-700">Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputClass} /></label><label className="block text-sm font-semibold text-slate-700">Address<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className={inputClass} /></label><label className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm font-semibold text-slate-700"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="h-4 w-4 accent-blue-700" />Account active</label>{actionError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}<div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={() => { setEditing(null); setForm(null); }} disabled={saving} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">Cancel</button><button disabled={saving} className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button></div></form></section></div>}
      </div>
    </main>
  );
}
