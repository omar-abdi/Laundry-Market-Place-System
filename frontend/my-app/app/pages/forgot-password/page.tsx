"use client";

import Link from "next/link";
import axios from "axios";
import { useState, type FormEvent } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage("");
    setError("");
    try {
      const response = await axios.post("/api/auth/forgot-password", { email });
      setMessage(response.data.message);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Reset link lama la diri karin."
        : "Reset link lama la diri karin.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-lg sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-800">Account recovery</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Forgot password?</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Geli email-kaaga. Haddii account jiro, waxaa laguugu soo diri doonaa link hal saac shaqaynaya.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Email address
            <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-600" />
          </label>
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
          <button type="submit" disabled={sending} className="w-full rounded-xl bg-sky-900 px-4 py-3 font-bold text-white disabled:opacity-60">{sending ? "Sending…" : "Send reset link"}</button>
        </form>
        <Link href="/pages/login" className="mt-5 block text-center text-sm font-semibold text-sky-800 hover:underline">Back to sign in</Link>
      </section>
    </main>
  );
}
