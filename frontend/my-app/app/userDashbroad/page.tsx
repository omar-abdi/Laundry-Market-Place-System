import Link from "next/link";

const dashboardLinks = [
  {
    title: "My Profile",
    description: "View your account details and status.",
    href: "/userDashbroad/profile",
    label: "Open profile",
    icon: "profile",
  },
  {
    title: "All Users",
    description: "Browse and view registered user accounts.",
    href: "/userDashbroad/users/all",
    label: "View users",
    icon: "users",
  },
] as const;

function DashboardIcon({ name }: { name: "profile" | "users" }) {
  if (name === "profile") {
    return (
      <svg
        className="h-6 w-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="3.5" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5 20a7 7 0 0 1 14 0"
        />
      </svg>
    );
  }

  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 20v-1.5a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4V20m16 0v-1.5a4 4 0 0 0-3-3.87M14 4.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
      />
    </svg>
  );
}

export default function UserDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-700">
          LaundryMarket
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Dashboard
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          Manage your profile and browse the user directory from one place.
        </p>
      </header>

      <section className="grid gap-5 md:grid-cols-2">
        {dashboardLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/[0.06] sm:p-7"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
              <DashboardIcon name={item.icon} />
            </div>
            <h2 className="mt-5 text-lg font-bold text-slate-900">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {item.description}
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
              {item.label}
              <span aria-hidden="true" className="transition group-hover:translate-x-1">
                &rarr;
              </span>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
