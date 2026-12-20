"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, UserRoundPlus } from "lucide-react";

type User = { _id: string; username: string; email: string; phone?: string; address?: string; gender?: "male" | "female" | "other" };
type Owner = { userId: string };
type OwnerForm = { userId: string; ownerCode: string; fullName: string; phone: string; email: string; gender: "male" | "female"; address: string; city: string; country: string };
const initialForm: OwnerForm = { userId: "", ownerCode: "", fullName: "", phone: "", email: "", gender: "male", address: "", city: "", country: "Somalia" };
const fieldClass = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

export default function RegisterOwnerPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [form, setForm] = useState<OwnerForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [createdOwnerId, setCreatedOwnerId] = useState("");

  useEffect(() => {
    Promise.all([
      axios.get("http://localhost:8000/api/users/all", { withCredentials: true }),
      axios.get("http://localhost:8000/api/owners/all", { withCredentials: true }),
    ]).then(([usersResponse, ownersResponse]) => {
      setUsers(usersResponse.data.users || []);
      setOwners((ownersResponse.data.owners || []).map((owner: { userId: string | { _id: string } }) => ({
        userId: typeof owner.userId === "string" ? owner.userId : owner.userId?._id,
      })));
    }).catch((requestError: unknown) => setError(
      axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Users lama soo qaadi karin. Hubi inaad admin ahaan u gashay."
        : "Users lama soo qaadi karin."
    )).finally(() => setLoading(false));
  }, []);

  const availableUsers = useMemo(() => users.filter((user) => !owners.some((owner) => owner.userId === user._id)), [users, owners]);

  function selectUser(userId: string) {
    const selected = users.find((user) => user._id === userId);
    setForm((current) => ({
      ...current,
      userId,
      fullName: selected?.username || "",
      phone: selected?.phone || "",
      email: selected?.email || "",
      address: selected?.address || "",
      gender: selected?.gender === "female" ? "female" : "male",
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const response = await axios.post("http://localhost:8000/api/owners/register", {
        ...form,
        // Code-ka form-ka lagu qoray ayaa backend-ka loo diraa si owner-1/owner-2 loo adeegsan karo.
        ownerCode: form.ownerCode.trim(),
        status: "active",
      }, { withCredentials: true });
      setCreatedOwnerId(response.data.owner._id);
      setOwners((current) => [...current, { userId: form.userId }]);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Owner lama diiwaangelin. Fadlan mar kale isku day."
        : "Owner lama diiwaangelin. Fadlan mar kale isku day.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 pb-10">
      <Link href="/userDashbraod" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft className="h-4 w-4" /> Admin dashboard</Link>
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <header className="bg-slate-950 px-6 py-7 text-white sm:px-8"><UserRoundPlus className="h-8 w-8 text-blue-300" /><h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Register laundry owner</h1><p className="mt-2 text-sm text-slate-300">Dooro user hore uga diiwaangashan system-ka, kadibna buuxi xogta owner-ka.</p></header>
        {loading ? <div className="flex min-h-56 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-700" /></div> : createdOwnerId ? (
          <div className="p-6 sm:p-8"><p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">Owner-ka si guul leh ayaa loo diiwaangeliyay.</p><div className="mt-5 flex flex-wrap gap-3"><Link href={`/userDashbraod/registerlaundry?ownerId=${createdOwnerId}`} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800">Hadda diiwaangeli laundry</Link><Link href="/userDashbraod/owners" className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Eeg owners</Link></div></div>
        ) : availableUsers.length === 0 && !error ? (
          <div className="p-8 text-sm text-slate-600">User aan owner hore u ahayn lama helin. Marka hore samee ama dooro user cusub.</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            <label className="block text-sm font-semibold text-slate-700">Account-ka user-ka<select required value={form.userId} onChange={(event) => selectUser(event.target.value)} className={fieldClass}><option value="">Dooro user</option>{availableUsers.map((user) => <option key={user._id} value={user._id}>{user.username} — {user.email}</option>)}</select></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">Owner code<input required maxLength={40} pattern="[A-Za-z0-9_-]+" title="Isticmaal xarfo, tirooyin, - ama _ oo keliya" placeholder="owner-2" value={form.ownerCode} onChange={(event) => setForm({ ...form, ownerCode: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Magaca buuxa<input required maxLength={100} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Telefoon<input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Gender<select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value as OwnerForm["gender"] })} className={fieldClass}><option value="male">Male</option><option value="female">Female</option></select></label>
              <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Cinwaan<input required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Magaalada<input required value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className={fieldClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Dalka<input required value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })} className={fieldClass} /></label>
            </div>
            <button disabled={saving || !form.userId} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "Waa la diiwaangelinayaa…" : "Diiwaangeli owner"}</button>
          </form>
        )}
      </section>
    </main>
  );
}
