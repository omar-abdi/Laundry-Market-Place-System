"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, WashingMachine } from "lucide-react";

type Owner = { _id: string; fullName: string; email?: string; phone: string; address: string; status: "active" | "inactive" };
type Laundry = { _id: string; ownerId: string | { _id: string } };
type LaundryForm = { ownerId: string; laundryName: string; phone: string; email: string; address: string; description: string; avatar: string };
const initialForm: LaundryForm = { ownerId: "", laundryName: "", phone: "", email: "", address: "", description: "", avatar: "" };
const fieldClass = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

export default function RegisterLaundryPage() {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [laundries, setLaundries] = useState<Laundry[]>([]);
  const [form, setForm] = useState<LaundryForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);

  useEffect(() => {
    const requestedOwnerId = new URLSearchParams(window.location.search).get("ownerId") || "";
    Promise.all([
      axios.get("http://localhost:8000/api/owners/all", { withCredentials: true }),
      axios.get("http://localhost:8000/api/laundries/all", { withCredentials: true }),
    ]).then(([ownersResponse, laundriesResponse]) => {
      const loadedOwners = ownersResponse.data.owners || [];
      setOwners(loadedOwners);
      setLaundries(laundriesResponse.data.laundries || []);
      const owner = loadedOwners.find((item: Owner) => item._id === requestedOwnerId);
      if (owner) {
        setForm((current) => ({ ...current, ownerId: owner._id, phone: owner.phone || "", email: owner.email || "", address: owner.address || "" }));
      }
    }).catch((requestError: unknown) => setError(
      axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Xogta owners lama soo qaadi karin. Hubi inaad admin ahaan u gashay."
        : "Xogta owners lama soo qaadi karin."
    )).finally(() => setLoading(false));
  }, []);

  const availableOwners = useMemo(() => owners.filter((owner) =>
    !laundries.some((laundry) => (typeof laundry.ownerId === "string" ? laundry.ownerId : laundry.ownerId?._id) === owner._id)
  ), [owners, laundries]);

  function selectOwner(ownerId: string) {
    const owner = owners.find((item) => item._id === ownerId);
    setForm((current) => ({
      ...current,
      ownerId,
      phone: owner?.phone || "",
      email: owner?.email || "",
      address: owner?.address || "",
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await axios.post("http://localhost:8000/api/laundries/register", {
        ...form,
        status: "active",
      }, { withCredentials: true });
      setCreated(true);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Laundry lama diiwaangelin. Hubi in owner-ku aanu laundry hore u lahayn."
        : "Laundry lama diiwaangelin. Fadlan mar kale isku day.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 pb-10">
      <Link href="/userDashbraod" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft className="h-4 w-4" /> Admin dashboard</Link>
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <header className="bg-slate-950 px-6 py-7 text-white sm:px-8"><WashingMachine className="h-8 w-8 text-blue-300" /><h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Register laundry</h1><p className="mt-2 text-sm text-slate-300">Ku xidh laundry-ga owner hore loo diiwaangeliyay.</p></header>
        {loading ? <div className="flex min-h-56 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-700" /></div> : created ? (
          <div className="p-6 sm:p-8"><p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">Laundry-ga si guul leh ayaa loo diiwaangeliyay.</p><div className="mt-5 flex flex-wrap gap-3"><Link href="/userDashbraod/laundries" className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800">Eeg laundries</Link><Link href="/userDashbraod/registerlaundry" className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Diiwaangeli mid kale</Link></div></div>
        ) : availableOwners.length === 0 && !error ? (
          <div className="p-8 text-sm text-slate-600">Owner aan laundry hore ugu xirnayn lama helin. Marka hore diiwaangeli owner cusub.</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            <label className="block text-sm font-semibold text-slate-700">Owner<select required value={form.ownerId} onChange={(event) => selectOwner(event.target.value)} className={fieldClass}><option value="">Dooro owner</option>{availableOwners.map((owner) => <option key={owner._id} value={owner._id}>{owner.fullName} — {owner.email || owner.phone}</option>)}</select></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">Magaca laundry-ga<input required value={form.laundryName} onChange={(event) => setForm({ ...form, laundryName: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Telefoon<input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Cinwaan<input required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Faahfaahin<textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Logo URL (ikhtiyaari)<input type="url" value={form.avatar} onChange={(event) => setForm({ ...form, avatar: event.target.value })} className={fieldClass} placeholder="https://example.com/logo.png" /></label>
            </div>
            <button disabled={saving || !form.ownerId} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "Waa la diiwaangelinayaa…" : "Diiwaangeli laundry"}</button>
          </form>
        )}
      </section>
    </main>
  );
}
