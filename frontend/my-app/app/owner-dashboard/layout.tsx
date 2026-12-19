import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import OwnerSidebar from "@/app/components/sidebar-owner/page";

export default function OwnerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Suspense fallback={null}>
          <OwnerSidebar />
        </Suspense>
      </div>
      <div className="lg:pl-64">
        <header className="border-b border-slate-200 bg-white px-5 py-4 lg:hidden">
          <span className="font-bold text-slate-900">LaundryMarket</span>
          <span className="ml-2 text-sm text-slate-500">Owner portal</span>
          <Link href="/owner-dashboard/orders" className="ml-4 text-sm font-semibold text-blue-700">
            Customer Orders
          </Link>
          <Link href="/owner-dashboard/notifications" className="ml-4 text-sm font-semibold text-blue-700">
            Notifications
          </Link>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
