import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <Link href="/owner-dashboard" className="mr-auto font-bold text-slate-900">LaundryMarket</Link>
            <Link href="/owner-dashboard" className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-800" aria-label="Owner dashboard">
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </Link>
            <Link href="/owner-dashboard/orders" className="text-sm font-semibold text-blue-700">
            Customer Orders
            </Link>
            <Link href="/owner-dashboard/notifications" className="text-sm font-semibold text-blue-700">
            Notifications
            </Link>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
