"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { Loader2, MapPin, Pencil, Phone, RefreshCw, Shirt, X } from "lucide-react";

type Laundry = { _id: string; laundryName: string; ownerId: string; phone: string; email: string; address: string; description?: string; avatar?: string; status: "active" | "inactive" };
type EditForm = Pick<Laundry, "laundryName" | "phone" | "email" | "address" | "description" | "avatar" | "status">;
const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500";

export default function AdminLaundriesPage() {
  const [laundries, setLaundries] = useState<Laundry[]>([]);
  const [editing, setEditing] = useState<Laundry | null>(null);
  const [form, setForm] = useState<EditForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadLaundries() {
    try {
      const response = await axios.get("http://localhost:8000/api/laundries/all", { withCredentials: true });
      setLaundries(response.data.laundries || []);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Laundries lama la soo qaadi karin." : "Laundries lama la soo qaadi karin.");
    } finally { setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    axios.get("http://localhost:8000/api/laundries/all", { withCredentials: true })
      .then((response) => { if (active) setLaundries(response.data.laundries || []); })
      .catch((requestError: unknown) => { if (active) setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Laundries lama la soo qaadi karin." : "Laundries lama la soo qaadi karin."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function refreshLaundries() {
    setLoading(true);
    setError("");
    void loadLaundries();
  }

  function startEditing(laundry: Laundry) {
    setEditing(laundry);
    setForm({ laundryName: laundry.laundryName, phone: laundry.phone, email: laundry.email, address: laundry.address, description: laundry.description || "", avatar: laundry.avatar || "", status: laundry.status });
    setError("");
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !form) return;
    setSaving(true);
    setError("");
    try {
      const response = await axios.put(`http://localhost:8000/api/laundries/${editing._id}`, form, { withCredentials: true });
      setLaundries((current) => current.map((item) => item._id === editing._id ? response.data.laundry : item));
      setEditing(null);
      setForm(null);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Laundry lama loo cusboonaysiin." : "Laundry lama loo cusboonaysiin.");
    } finally { setSaving(false); }
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 pb-10">
      <header className="flex flex-col gap-4 rounded-3xl bg-slate-950 px-6 py-7 text-white sm:flex-row sm:items-end sm:justify-between sm:px-8"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Administration</p><h1 className="mt-2 text-3xl font-extrabold">Laundries</h1><p className="mt-2 text-sm text-slate-300">Eeg oo cusboonaysii laundries-ka firfircoon.</p></div><div className="flex gap-2"><button onClick={refreshLaundries} className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold hover:bg-white/10"><RefreshCw className="h-4 w-4" /> Refresh</button><Link href="/userDashbraod/registerlaundry" className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold hover:bg-blue-500">+ Register laundry</Link></div></header>
      {error && !editing && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <div className="flex min-h-56 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-700" /></div> : laundries.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center"><Shirt className="mx-auto h-10 w-10 text-slate-400" /><h2 className="mt-4 font-bold text-slate-900">No active laundries</h2><Link href="/userDashbraod/registerlaundry" className="mt-4 inline-flex text-sm font-bold text-blue-700">Register a laundry</Link></div> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{laundries.map((laundry) => <article key={laundry._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex h-36 items-center justify-center bg-slate-50">{laundry.avatar ? <img src={laundry.avatar} alt={`${laundry.laundryName} logo`} className="h-full w-full object-cover" /> : <Shirt className="h-10 w-10 text-blue-800" />}</div><div className="p-5"><div className="flex items-start justify-between gap-3"><h2 className="text-lg font-bold text-slate-900">{laundry.laundryName}</h2><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold capitalize text-emerald-700">{laundry.status}</span></div><p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><MapPin className="h-4 w-4 shrink-0 text-blue-700" />{laundry.address}</p><p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><Phone className="h-4 w-4 text-blue-700" />{laundry.phone}</p><p className="mt-2 truncate text-sm text-slate-500">{laundry.email}</p><button onClick={() => startEditing(laundry)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Pencil className="h-4 w-4" /> Edit laundry</button></div></article>)}</div>
      )}
      {editing && form && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="edit-laundry-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"><header className="flex items-center justify-between border-b border-slate-100 p-5"><div><p className="text-xs font-bold uppercase tracking-wide text-blue-700">Administration</p><h2 id="edit-laundry-title" className="mt-1 text-xl font-bold text-slate-900">Edit laundry</h2></div><button type="button" onClick={() => { setEditing(null); setForm(null); }} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button></header><form onSubmit={handleSave} className="space-y-4 p-5"><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Name<input required value={form.laundryName} onChange={(event) => setForm({ ...form, laundryName: event.target.value })} className={inputClass} /></label><label className="text-sm font-semibold text-slate-700">Phone<input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputClass} /></label><label className="text-sm font-semibold text-slate-700">Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} /></label><label className="text-sm font-semibold text-slate-700">Address<input required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className={inputClass} /></label><label className="text-sm font-semibold text-slate-700 sm:col-span-2">Description<textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={inputClass} /></label><label className="text-sm font-semibold text-slate-700 sm:col-span-2">Logo URL<input type="url" value={form.avatar} onChange={(event) => setForm({ ...form, avatar: event.target.value })} className={inputClass} /></label></div>{error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}<div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={() => { setEditing(null); setForm(null); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">Cancel</button><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "Saving…" : "Save changes"}</button></div></form></section></div>}
    </main>
  );
}
