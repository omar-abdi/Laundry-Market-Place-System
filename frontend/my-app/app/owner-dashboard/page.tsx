
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Store,
  Users,
  Shirt,
  UserRound,
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";

export default function OwnerDashboard() {
  const [laundry, setLaundry] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [ownerRes, employeeRes, serviceRes] =
          await Promise.all([
            axios.get("http://localhost:8000/api/owners/profile", {
              withCredentials: true,
            }),
            axios.get("http://localhost:8000/api/employees/my", {
              withCredentials: true,
            }),
            axios.get("http://localhost:8000/api/services/my", {
              withCredentials: true,
            }),
          ]);

        setLaundry(ownerRes.data.laundry);
        setEmployees(employeeRes.data.employees || []);
        setServices(serviceRes.data.services || []);
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  const activeServices = services.filter(
    (service) => service.status === "active"
  ).length;

  const stats = [
    {
      title: "My Laundry",
      value: laundry?.laundryName || "My Laundry",
      icon: Store,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Employees",
      value: employees.length,
      icon: Users,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Services",
      value: services.length,
      icon: Shirt,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Active Services",
      value: activeServices,
      icon: BriefcaseBusiness,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Owner Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Welcome back! Here is an overview of your laundry business.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {item.title}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-800">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Laundry Information */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">
          My Laundry Information
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-slate-500">Laundry Name</p>
            <p className="mt-1 font-semibold text-slate-800">
              {laundry?.laundryName || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Location</p>
            <p className="mt-1 font-semibold text-slate-800">
              {laundry?.address || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Phone</p>
            <p className="mt-1 font-semibold text-slate-800">
              {laundry?.phone || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Email</p>
            <p className="mt-1 font-semibold text-slate-800">
              {laundry?.email || "Not available"}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Access */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-slate-800">
          Quick Access
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          <Link
            href="/owner-dashboard/profile"
            className="flex items-center justify-between rounded-xl border bg-white p-5 transition hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <UserRound className="text-blue-600" />
              <div>
                <p className="font-semibold text-slate-800">
                  My Profile
                </p>
                <p className="text-sm text-slate-500">
                  View owner information
                </p>
              </div>
            </div>
            <ArrowRight size={18} />
          </Link>

          <Link
            href="/owner-dashboard/employees"
            className="flex items-center justify-between rounded-xl border bg-white p-5 transition hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <Users className="text-purple-600" />
              <div>
                <p className="font-semibold text-slate-800">
                  My Employees
                </p>
                <p className="text-sm text-slate-500">
                  Manage your employees
                </p>
              </div>
            </div>
            <ArrowRight size={18} />
          </Link>

          <Link
            href="/owner-dashboard/service/myservice"
            className="flex items-center justify-between rounded-xl border bg-white p-5 transition hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <Shirt className="text-green-600" />
              <div>
                <p className="font-semibold text-slate-800">
                  My Services
                </p>
                <p className="text-sm text-slate-500">
                  Manage laundry services
                </p>
              </div>
            </div>
            <ArrowRight size={18} />
          </Link>

        </div>
      </div>

    </div>
  );
}
