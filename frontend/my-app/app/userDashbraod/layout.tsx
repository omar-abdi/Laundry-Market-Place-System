"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Sidebar from "@/app/components/sidebar/Sidebar";
import { useUserStore } from "@/app/userStore/user";

export default function UserDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [checkingOwner, setCheckingOwner] = useState(true);
  const user = useUserStore((state) => state.user);
  const hasHydrated = useUserStore((state) => state.hasHydrated);
  const hydrateUser = useUserStore((state) => state.hydrateUser);

  useEffect(() => {
    if (!hasHydrated) {
      hydrateUser();
      return;
    }
    if (!user) {
      router.replace("/pages/login");
      return;
    }

    let active = true;
    // Owner kasta User Dashboard-ka ha laga celiyo, inactive owner-na wuu ku jiraa.
    axios.get<{ isOwner: boolean }>("http://localhost:8000/api/owner-dashboard/role-check", {
      withCredentials: true,
    }).then((response) => {
      // Haddii account-ku owner yahay, u wareeji Owner Dashboard-ka.
      if (!active) return;
      if (response.data.isOwner) router.replace("/owner-dashboard");
      else setCheckingOwner(false);
    }).catch((error) => {
      if (active && axios.isAxiosError(error) && error.response?.status === 401) {
        router.replace("/pages/login");
        return;
      }
      // Haddii hubinta role-ku ku fashilanto, user caadi ah weli ha sii galo dashboard-ka.
      if (active) setCheckingOwner(false);
    });

    return () => { active = false; };
  }, [hasHydrated, hydrateUser, router, user]);

  if (!hasHydrated || checkingOwner || !user) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">Hubinaya gelitaanka...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Suspense fallback={null}>
        <Sidebar
          mobileOpen={mobileOpen}
          onNavigate={() => setMobileOpen(false)}
        />
      </Suspense>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <span className="font-semibold text-slate-900">LaundryMarket</span>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
