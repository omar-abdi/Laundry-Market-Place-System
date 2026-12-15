"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { BriefcaseBusiness, Loader2, Mail, Phone, Plus, Trash2, UserRound } from "lucide-react";

type Employee = {
  _id: string;
  fullName: string;
  phone: string;
  email?: string;
  position: string;
  salary?: number;
  status: "active" | "inactive";
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/employees", { withCredentials: true })
      .then((response) => setEmployees(response.data.employees || []))
      .catch((requestError: unknown) => {
        setError(
          axios.isAxiosError(requestError)
            ? requestError.response?.data?.message || "Could not load employees."
            : "Could not load employees."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (employee: Employee) => {
    if (!window.confirm(`Delete ${employee.fullName} from your employee list?`)) return;

    setError("");
    setDeletingId(employee._id);
    try {
      await axios.delete(`http://localhost:8000/api/employees/${employee._id}`, {
        withCredentials: true,
      });
      setEmployees((current) => current.filter((item) => item._id !== employee._id));
    } catch (requestError: unknown) {
      setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Could not delete employee."
          : "Could not delete employee."
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Team management</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-sky-900 sm:text-4xl">Employees</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">Register and manage staff for your laundry.</p>
        </div>
        <Link href="/owner-dashboard/emplo/add" className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-slate-50 shadow-md shadow-sky-900/15 transition hover:bg-sky-800">
          <Plus className="h-4 w-4" /> Add employee
        </Link>
      </header>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">{error}</div>
      ) : employees.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-sky-900 shadow-sm"><BriefcaseBusiness className="h-8 w-8" /></span>
          <h2 className="mt-5 text-xl font-bold text-sky-900">No employees yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Add your first team member to keep your laundry staff information organized.</p>
          <Link href="/owner-dashboard/emplo/add" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-slate-50 transition hover:bg-sky-800"><Plus className="h-4 w-4" /> Register employee</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {employees.map((employee) => (
            <article key={employee._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-sky-900"><UserRound className="h-6 w-6" /></span>
                <div className="min-w-0 flex-1">
                  <Link href={`/owner-dashboard/emplo/${employee._id}`} className="block truncate text-lg font-bold text-sky-900 hover:text-sky-700">{employee.fullName}</Link>
                  <p className="mt-1 text-sm text-slate-500">{employee.position}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold capitalize text-emerald-700">{employee.status}</span>
              </div>
              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-sky-900" />{employee.phone}</p>
                {employee.email && <p className="flex min-w-0 items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-sky-900" /><span className="truncate">{employee.email}</span></p>}
                <p className="flex items-center gap-2 font-semibold text-sky-900">
                  <span className="flex h-4 w-4 items-center justify-center text-xs">$</span>
                  {typeof employee.salary === "number" ? `${employee.salary.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / month` : "Salary not set"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(employee)}
                disabled={deletingId === employee._id}
                className="mt-4 inline-flex items-center justify-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId === employee._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {deletingId === employee._id ? "Deleting..." : "Delete employee"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
