import Link from "next/link";

export default function UserDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8 rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-800 p-6 text-white shadow-lg shadow-blue-900/10 sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-100">
          LaundryMarket
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Dashboard
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
          Manage your profile and browse the user directory from one place.
        </p>
      </header>

      <section className="grid gap-5 md:grid-cols-2">
        <Link
          href="/userDashbraod/orders"
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/[0.06] sm:p-7"
        >
          <h2 className="text-lg font-bold text-slate-900">My Orders</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            View your laundry orders, pickup times, totals, and current status.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
            View orders
            <span aria-hidden="true" className="transition group-hover:translate-x-1">
              &rarr;
            </span>
          </span>
        </Link>

        <Link
          href="/userDashbraod/profile"
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/[0.06] sm:p-7"
        >
          <h2 className="text-lg font-bold text-slate-900">My Profile</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            View your account details and status.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
            Open profile
            <span aria-hidden="true" className="transition group-hover:translate-x-1">
              &rarr;
            </span>
          </span>
        </Link>

        <Link
          href="/userDashbraod/users/all"
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/[0.06] sm:p-7"
        >
          <h2 className="text-lg font-bold text-slate-900">All Users</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Browse and search registered user accounts.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
            View users
            <span aria-hidden="true" className="transition group-hover:translate-x-1">
              &rarr;
            </span>
          </span>
        </Link>
      </section>
    </div>
  );
}
