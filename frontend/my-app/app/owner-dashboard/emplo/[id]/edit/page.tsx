"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { ArrowLeft, BriefcaseBusiness, Loader2 } from "lucide-react";

type EmployeeForm = {
  fullName: string;
  phone: string;
  email: string;
  position: string;
  salary: string;
  status: "active" | "inactive";
};

const emptyForm: EmployeeForm = { fullName: "", phone: "", email: "", position: "", salary: "", status: "active" };
const inputClass = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-sky-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10";

function EditEmployeeForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [form, setForm] = useState<EmployeeForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    axios.get(`/api/employees/${id}`, { withCredentials: true })
      .then((response) => {
        const employee = response.data.employee;
        setForm({
          fullName: employee.fullName || "",
          phone: employee.phone || "",
          email: employee.email || "",
          position: employee.position || "",
          salary: String(employee.salary ?? ""),
          status: employee.status === "inactive" ? "inactive" : "active",
        });
      })
      .catch((requestError: unknown) => setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Could not load employee."
          : "Could not load employee."
      ))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await axios.put(`/api/employees/${id}`, {
        ...form,
        salary: Number(form.salary),
      }, { withCredentials: true });
      router.push(`/owner-dashboard/emplo/${id}`);
      router.refresh();
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Could not update employee. Please try again."
        : "Could not update employee. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <Link href={`/owner-dashboard/emplo/${id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-sky-900 transition hover:text-sky-700"><ArrowLeft className="h-4 w-4" /> Back to employee</Link>
      {loading ? <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div> : error && !form.fullName ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">{error}</div>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-sky-900 px-6 py-7 text-white sm:px-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10"><BriefcaseBusiness className="h-5 w-5" /></span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">Edit employee</h1>
            <p className="mt-2 text-sm text-white/75">Update this employee&apos;s details and work status.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
            {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Employee full name<input className={inputClass} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} maxLength={100} required /></label>
              <label className="text-sm font-semibold text-slate-700">Phone number<input className={inputClass} type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} maxLength={30} required /></label>
              <label className="text-sm font-semibold text-slate-700">Position<input className={inputClass} value={form.position} onChange={(event) => setForm({ ...form, position: event.target.value })} maxLength={80} required /></label>
              <label className="text-sm font-semibold text-slate-700">Monthly salary (USD)<input className={inputClass} type="number" min="0" step="0.01" value={form.salary} onChange={(event) => setForm({ ...form, salary: event.target.value })} required /></label>
              <label className="text-sm font-semibold text-slate-700">Status<select className={inputClass} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as EmployeeForm["status"] })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
              <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Email address <span className="font-normal text-slate-400">(optional)</span><input className={inputClass} type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} maxLength={254} /></label>
            </div>
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <Link href={`/owner-dashboard/emplo/${id}`} className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Cancel</Link>
              <button type="submit" disabled={saving || loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60">{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "Saving..." : "Save changes"}</button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}

export default function EditEmployeePage() {
  return (
    <Suspense fallback={<div className="flex min-h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>}>
      <EditEmployeeForm />
    </Suspense>
  );
}
