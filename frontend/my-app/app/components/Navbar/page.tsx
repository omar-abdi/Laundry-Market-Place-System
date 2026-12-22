"use client";

import Link from "next/link";
import axios from "axios";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Building2,
  ChevronDown,
  CircleHelp,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  ShoppingCart,
  Shirt,
  X,
} from "lucide-react";
import { useUserStore } from "../../userStore/user";
import { useOrderStore } from "../../orderStore/order";

const navigation = [
  { label: "Laundries", href: "/pages/laundries", icon: Building2 },
  { label: "Services", href: "/pages/services", icon: Shirt },
  { label: "Contact", href: "/pages/contact", icon: Mail },
  { label: "About", href: "/pages/about", icon: Info },
  { label: "Help", href: "/pages/help", icon: CircleHelp },
  { label: "Cart", href: "/pages/cart", icon: ShoppingCart },
];


export default function Navbar() {
  const { user, logout, loading, hydrateUser } = useUserStore();
  const cartCount = useOrderStore((state) => state.items.reduce((count, item) => count + item.quantity, 0));
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  // Hydration-ka user-ka waxaa la sameeyaa browser-ka kadib render-ka isku midka ah.
  useEffect(() => {
    hydrateUser();
    void useOrderStore.persist.rehydrate();
  }, [hydrateUser]);

  useEffect(() => {
    let active = true;
    if (!user) {
      setIsOwner(false);
      return () => { active = false; };
    }
    axios.get<{ isOwner: boolean }>("http://localhost:8000/api/owner-dashboard/role-check", { withCredentials: true })
      .then((response) => { if (active) setIsOwner(response.data.isOwner); })
      .catch(() => { if (active) setIsOwner(false); });
    return () => { active = false; };
  }, [user?._id]);

  if (pathname.startsWith("/userDashbraod")) return null;

  const closeMenu = () => setIsOpen(false);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    router.replace("/");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-slate-50/95 shadow-sm shadow-slate-200/40 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" onClick={closeMenu} className="group flex shrink-0 items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-900 text-slate-50 shadow-lg shadow-sky-900/15 transition duration-200 group-hover:-rotate-3 group-hover:scale-105">
            <Shirt className="h-5 w-5" />
          </span>
          
          <span>
            <span className="block text-base font-extrabold tracking-tight text-sky-900 sm:text-lg">
              Laundry<span className="text-sky-500">Market</span>
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-slate-500 sm:block">
              Fresh clothes, easy life
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navigation.filter(({ label }) => label !== "Cart" || !isOwner).map(({ label, href }) => {
            const active = (label === "Services" && pathname.startsWith("/pages/services")) || (label === "Contact" && pathname.startsWith("/pages/contact"));
            return (
              <Link
                key={label}
                href={href}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-white text-sky-900 shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-sky-900"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">{label}{label === "Cart" && cartCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-900 px-1 text-[10px] text-white">{cartCount}</span>}</span>
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              {isOwner && <Link href="/owner-dashboard" className="inline-flex items-center gap-2 rounded-xl bg-sky-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-sky-800"><LayoutDashboard className="h-4 w-4" /> Owner Dashboard</Link>}
              <Link
                href="/userDashbraod"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-sky-900 transition hover:bg-white"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-900 text-xs font-bold uppercase text-slate-50">
                  {user.avatar?.charAt(0) || "U"}
                </span>
                <span className="max-w-28 truncate">{user.username}</span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </Link>
              <button type="button" onClick={handleLogout} disabled={loading} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-red-600 disabled:opacity-50">
                <LogOut className="h-4 w-4" />
                {loading ? "Logging out…" : "Log out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/pages/login"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-sky-900 transition hover:bg-white"
              >
                Login
              </Link>
              <Link
                href="/pages/signup"
                className="rounded-xl bg-sky-900 px-4 py-2.5 text-sm font-bold text-slate-50 shadow-md shadow-sky-900/15 transition hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-sky-900 shadow-sm transition hover:border-sky-500 lg:hidden"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 pb-5 pt-3 lg:hidden">
          <div className="mx-auto max-w-7xl space-y-1">
            {navigation.filter(({ label }) => label !== "Cart" || !isOwner).map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-sky-900"
              >
                <Icon className="h-[18px] w-[18px] text-sky-900" />
                <span className="flex flex-1 items-center justify-between">{label}{label === "Cart" && cartCount > 0 && <span className="rounded-full bg-sky-900 px-2 py-0.5 text-xs text-white">{cartCount}</span>}</span>
              </Link>
            ))}
            <div className="mt-3 flex gap-3 border-t border-slate-200 pt-4">
              {user ? (
                <>
                  {isOwner && <Link href="/owner-dashboard" onClick={closeMenu} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-900 px-4 py-3 text-sm font-bold text-white"><LayoutDashboard className="h-4 w-4" /> Owner Dashboard</Link>}
                  <Link
                    href="/userDashbraod"
                    onClick={closeMenu}
                    className="flex-1 rounded-xl bg-sky-900 px-4 py-3 text-center text-sm font-bold text-slate-50"
                  >
                    {user.username || "My account"}
                  </Link>
                  <button type="button" onClick={handleLogout} disabled={loading} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-50">
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/pages/login"
                    onClick={closeMenu}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-semibold text-sky-900"
                  >
                    Login
                  </Link>
                  <Link
                    href="/pages/signup"
                    onClick={closeMenu}
                    className="flex-1 rounded-xl bg-sky-900 px-4 py-3 text-center text-sm font-bold text-slate-50"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
