
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  BriefcaseBusiness,
  Loader2,
  Plus,
  Trash2,
  Eye,
  Pencil,
} from "lucide-react";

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
      .get("http://localhost:8000/api/employees", {
        withCredentials: true,
      })
      .then((response) =>
        setEmployees(response.data.employees || [])
      )
      .catch((requestError: unknown) => {
        setError(
          axios.isAxiosError(requestError)
            ? requestError.response?.data?.message ||
                "Could not load employees."
            : "Could not load employees."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (employee: Employee) => {
    if (
      !window.confirm(
        `Delete ${employee.fullName} from your employee list?`
      )
    )
      return;

    setError("");
    setDeletingId(employee._id);

    try {
      await axios.delete(
        `http://localhost:8000/api/employees/${employee._id}`,
        { withCredentials: true }
      );

      setEmployees((current) =>
        current.filter((item) => item._id !== employee._id)
      );
    } catch (requestError: unknown) {
      setError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message ||
              "Could not delete employee."
          : "Could not delete employee."
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10">

      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">
            Team management
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-sky-900 sm:text-4xl">
            Employees
          </h1>

          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Register and manage staff for your laundry.
          </p>
        </div>

        <Link
          href="/owner-dashboard/emplo/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-sky-800"
        >
          <Plus className="h-4 w-4" />
          Add employee
        </Link>
      </header>

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-sky-900" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {error}
        </div>
      ) : employees.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
          <BriefcaseBusiness className="mx-auto h-12 w-12 text-sky-900" />

          <h2 className="mt-4 text-xl font-bold text-sky-900">
            No employees yet
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Add your first team member to manage your laundry staff.
          </p>

          <Link
            href="/owner-dashboard/emplo/add"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800"
          >
            <Plus className="h-4 w-4" />
            Register employee
          </Link>
        </div>
      ) : (
        /* Employees Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Position</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Salary</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {employees.map((employee) => (
                  <tr
                    key={employee._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-sky-900">
                          <BriefcaseBusiness className="h-5 w-5" />
                        </span>

                        <span className="font-bold text-slate-800">
                          {employee.fullName}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-600">
                      {employee.position}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {employee.phone}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {employee.email || "—"}
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {typeof employee.salary === "number"
                        ? `$${employee.salary.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}`
                        : "Not set"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          employee.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">

                        <Link
                          href={`/owner-dashboard/emplo/${employee._id}`}
                          title="View employee"
                          className="rounded-lg p-2 text-sky-900 transition hover:bg-sky-50"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>

                        <Link
                          href={`/owner-dashboard/emplo/${employee._id}/edit`}
                          title="Edit employee"
                          className="rounded-lg p-2 text-emerald-700 transition hover:bg-emerald-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(employee)}
                          disabled={deletingId === employee._id}
                          title="Delete employee"
                          className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                        >
                          {deletingId === employee._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}

              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
            Total employees:{" "}
            <span className="font-bold text-sky-900">
              {employees.length}
            </span>
          </div>

        </div>
      )}
    </div>
  );
}
