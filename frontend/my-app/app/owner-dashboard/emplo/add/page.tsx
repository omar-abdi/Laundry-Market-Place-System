"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ArrowLeft, BriefcaseBusiness, Loader2 } from "lucide-react";

export default function AddEmployeePage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [position, setPosition] = useState("");
  const [salary, setSalary] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      await axios.post(
        "http://localhost:8000/api/employees",
        { fullName, phone, email, position, salary: Number(salary) },
        { withCredentials: true }
      );
      router.push("/owner-dashboard/emplo");
    } catch (requestError) {
      setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Could not register employee. Please try again."
          : "Could not register employee. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const fieldClass = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-sky-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10";

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <Link href="/owner-dashboard/emplo" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-900 transition hover:text-sky-700">
        <ArrowLeft className="h-4 w-4" /> Back to employees
      </Link>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-sky-900 px-6 py-7 text-slate-50 sm:px-8">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10"><BriefcaseBusiness className="h-5 w-5" /></span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">Register an employee</h1>
          <p className="mt-2 text-sm leading-6 text-slate-50/75">Add a team member to your laundry staff records.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Employee full name <span className="text-red-600">*</span>
              <input className={fieldClass} value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" maxLength={100} required placeholder="Enter full name" />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Phone number <span className="text-red-600">*</span>
              <input className={fieldClass} value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" autoComplete="tel" maxLength={30} required placeholder="Enter phone number" />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Position <span className="text-red-600">*</span>
              <input className={fieldClass} value={position} onChange={(event) => setPosition(event.target.value)} maxLength={80} required placeholder="e.g. Laundry attendant" />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Monthly salary (USD) <span className="text-red-600">*</span>
              <input className={fieldClass} value={salary} onChange={(event) => setSalary(event.target.value)} type="number" min="0" step="0.01" inputMode="decimal" required placeholder="e.g. 250.00" />
            </label>
            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Email address <span className="font-normal text-slate-400">(optional)</span>
              <input className={fieldClass} value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" maxLength={254} placeholder="employee@example.com" />
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <Link href="/owner-dashboard/emplo" className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Cancel</Link>
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-slate-50 transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Registering..." : "Register employee"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
