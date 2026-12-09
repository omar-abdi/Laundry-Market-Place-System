
"use client";

import { useUserStore } from "@/app/userStore/usermanaments";
import React, { useEffect, useState } from "react";
import Link from "next/link";

type User = {
  _id: string;
  Name: string;
  email: string;
  isAdmin: boolean;
};

export default function Page() {
  const { getAllUsers } = useUserStore();

  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
   
const fetchUsers = async () => {
      setLoading(true);
      await getAllUsers();
      const allUsers = useUserStore.getState().users;
      setUsers(allUsers);
      setLoading(false);
    }
   fetchUsers();
  }, [getAllUsers]);

  const filteredUsers = users.filter(
    (user) =>
      user.Name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-10 md:px-10">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-600">
              User Management
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              All Users
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage and view all registered users.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <p className="text-sm text-slate-500">Total Users</p>
            <h2 className="text-2xl font-bold text-slate-900">
              {users.length}
            </h2>
          </div>
        </div>

        {/* Search */}
        <div className="mb-7">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Users */}
        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <h2 className="text-lg font-semibold text-slate-800">
              No users found
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Try another name or email.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {filteredUsers.map((user) => (
              <div
                key={user._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* User Avatar */}
                <div className="mb-5 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                    {user.Name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-slate-900">
                      {user.Name}
                    </h2>

                    <p className="truncate text-sm text-slate-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                {/* Role */}
                <div className="mb-5">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      user.isAdmin
                        ? "bg-purple-100 text-purple-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {user.isAdmin ? "Admin" : "User"}
                  </span>
                </div>

                {/* Details Button */}
                <Link
                  href={`/user/${user._id}`}
                  className="flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  View Details →
                </Link>
              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
}
