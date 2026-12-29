"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, BriefcaseBusiness, Loader2, Mail, Pencil, Phone, UserRound } from "lucide-react";

type Employee = {
  _id: string;
  fullName: string;
  phone: string;
  email?: string;
  position: string;
  salary?: number;
  status: "active" | "inactive";
  createdAt: string;
};

function EmployeeDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    axios
      .get(`/api/employees/${id}`, { withCredentials: true })
      .then((response) => setEmployee(response.data.employee))
      .catch((requestError: unknown) => {
        setError(
          axios.isAxiosError(requestError)
            ? requestError.response?.data?.message || "Could not load employee details."
            : "Could not load employee details."
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <Link href="/owner-dashboard/emplo" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-900 hover:text-sky-700">
        <ArrowLeft className="h-4 w-4" /> Back to employees
      </Link>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>
      ) : error || !employee ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">{error || "Employee not found."}</div>
      ) : (
        <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-sky-900 px-6 py-8 text-slate-50 sm:px-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10"><UserRound className="h-7 w-7" /></span>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-slate-50/70">Employee details</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{employee.fullName}</h1>
            <p className="mt-2 text-sm text-slate-50/80">{employee.position}</p>
          </div>

          <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-8">
            <div className="rounded-2xl bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500"><Phone className="h-4 w-4 text-sky-900" /> Phone</div>
              <p className="mt-3 break-words text-base font-bold text-sky-900">{employee.phone}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500"><Mail className="h-4 w-4 text-sky-900" /> Email</div>
              <p className="mt-3 break-all text-base font-bold text-sky-900">{employee.email || "Not provided"}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500"><BriefcaseBusiness className="h-4 w-4 text-sky-900" /> Position</div>
              <p className="mt-3 text-base font-bold text-sky-900">{employee.position}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Monthly salary</p>
              <p className="mt-3 text-base font-bold text-sky-900">
                {typeof employee.salary === "number" ? `USD ${employee.salary.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / month` : "Not set"}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Status</p>
              <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold capitalize text-emerald-700">{employee.status}</span>
            </div>
            <p className="text-xs text-slate-500 sm:col-span-2">Registered {new Date(employee.createdAt).toLocaleDateString()}</p>
          </div>
          <div className="border-t border-slate-100 px-5 py-4 sm:px-8">
            <Link href={`/owner-dashboard/emplo/${employee._id}/edit`} className="inline-flex items-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-800"><Pencil className="h-4 w-4" /> Edit employee</Link>
          </div>
        </article>
      )}
    </div>
  );
}

export default function EmployeeDetailsPage() {
  return (
    <Suspense fallback={<div className="flex min-h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>}>
      <EmployeeDetailsContent />
    </Suspense>
  );
}
