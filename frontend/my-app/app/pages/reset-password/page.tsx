"use client";

import Link from "next/link";
import axios from "axios";
import { useEffect, useState, type FormEvent } from "react";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password !== confirmPassword) {
      setError("Passwords-ku isma laha.");
      return;
    }
    setSaving(true);
    try {
      const response = await axios.post("/api/auth/reset-password", { token, password });
      setMessage(response.data.message);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Password-ka lama beddeli karin."
        : "Password-ka lama beddeli karin.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-lg sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-800">Account recovery</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Set a new password</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {!token && <label className="block text-sm font-semibold text-slate-700">Reset token<input required value={token} onChange={(event) => setToken(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-600" /></label>}
          <label className="block text-sm font-semibold text-slate-700">New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-600" /></label>
          <label className="block text-sm font-semibold text-slate-700">Confirm new password<input type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-600" /></label>
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
          <button type="submit" disabled={saving || !token} className="w-full rounded-xl bg-sky-900 px-4 py-3 font-bold text-white disabled:opacity-60">{saving ? "Saving…" : "Reset password"}</button>
        </form>
        <Link href="/pages/login" className="mt-5 block text-center text-sm font-semibold text-sky-800 hover:underline">Back to sign in</Link>
      </section>
    </main>
  );
}
