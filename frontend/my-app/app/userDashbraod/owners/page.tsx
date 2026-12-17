"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Loader2, Plus, RefreshCw, ShieldCheck, UserRound } from "lucide-react";

type Owner = { _id: string; userId?: string | { _id: string; username?: string; email?: string }; ownerCode: string; fullName: string; phone: string; email?: string; city: string; status: "active" | "inactive" };

export default function AdminOwnersPage() {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  async function loadOwners() {
    try {
      const response = await axios.get("http://localhost:8000/api/owners/all", { withCredentials: true });
      setOwners(response.data.owners || []);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Owners lama la soo qaadi karin." : "Owners lama la soo qaadi karin.");
    } finally { setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    axios.get("http://localhost:8000/api/owners/all", { withCredentials: true })
      .then((response) => { if (active) setOwners(response.data.owners || []); })
      .catch((requestError: unknown) => { if (active) setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Owners lama la soo qaadi karin." : "Owners lama la soo qaadi karin."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function refreshOwners() {
    setLoading(true);
    setError("");
    void loadOwners();
  }

  async function toggleStatus(owner: Owner) {
    setUpdatingId(owner._id);
    setError("");
    try {
      const status = owner.status === "active" ? "inactive" : "active";
      const response = await axios.put(`http://localhost:8000/api/owners/${owner._id}`, { status }, { withCredentials: true });
      setOwners((current) => current.map((item) => item._id === owner._id ? response.data.owner : item));
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Status-ka owner-ka lama beddeli karin." : "Status-ka owner-ka lama beddeli karin.");
    } finally { setUpdatingId(""); }
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 pb-10">
      <header className="flex flex-col gap-4 rounded-3xl bg-slate-950 px-6 py-7 text-white sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Administration</p><h1 className="mt-2 text-3xl font-extrabold">Laundry owners</h1><p className="mt-2 text-sm text-slate-300">Eeg owners-ka, xaaladdooda, kuna xidh user account.</p></div>
        <div className="flex gap-2"><button onClick={refreshOwners} className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold hover:bg-white/10"><RefreshCw className="h-4 w-4" /> Refresh</button><Link href="/userDashbraod/registerowner" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold hover:bg-blue-500"><Plus className="h-4 w-4" /> Register owner</Link></div>
      </header>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <div className="flex min-h-56 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-700" /></div> : owners.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center"><UserRound className="mx-auto h-10 w-10 text-slate-400" /><h2 className="mt-4 font-bold text-slate-900">No owners registered</h2><Link href="/userDashbraod/registerowner" className="mt-4 inline-flex text-sm font-bold text-blue-700">Register the first owner</Link></div> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{owners.map((owner) => {
          const linkedUser = typeof owner.userId === "object" ? owner.userId : null;
          return <article key={owner._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800"><UserRound className="h-5 w-5" /></span><div className="min-w-0"><h2 className="truncate font-bold text-slate-900">{owner.fullName}</h2><p className="truncate text-sm text-slate-500">{owner.email}</p></div></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${owner.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{owner.status}</span></div>
            <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm"><div className="flex justify-between gap-3"><dt className="text-slate-500">Owner code</dt><dd className="font-semibold text-slate-800">{owner.ownerCode}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Phone</dt><dd className="font-semibold text-slate-800">{owner.phone}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">City</dt><dd className="font-semibold text-slate-800">{owner.city}</dd></div>{linkedUser && <div className="flex justify-between gap-3"><dt className="text-slate-500">Linked user</dt><dd className="truncate font-semibold text-slate-800">{linkedUser.username || linkedUser.email}</dd></div>}</dl>
            <button type="button" onClick={() => void toggleStatus(owner)} disabled={updatingId === owner._id} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{updatingId === owner._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}{owner.status === "active" ? "Deactivate owner" : "Activate owner"}</button>
          </article>;
        })}</div>
      )}
    </main>
  );
}
