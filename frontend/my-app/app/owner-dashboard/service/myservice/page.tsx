
"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import {
  Loader2,
  Plus,
  Shirt,
  Tag,
  DollarSign,
  FileText,
  CheckCircle2,
  XCircle,
  Layers,
  Pencil,
  X,
  ImagePlus,
  Trash2,
} from "lucide-react";

type Service = {
  _id: string;
  serviceName: string;
  description?: string;
  imageUrl?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
  status: "active" | "inactive";
};

const priceLabels: Record<Service["priceType"], string> = {
  per_item: "Shay kasta",
  per_kg: "Kiilo kasta",
  fixed: "Qiime go'an",
};

type ServiceForm = { serviceName: string; description: string; imageUrl: string; price: string; priceType: Service["priceType"]; status: Service["status"] };
const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sky-500";

export default function MyServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);

  function startEditing(service: Service) {
    setEditing(service);
    setForm({ serviceName: service.serviceName, description: service.description || "", imageUrl: service.imageUrl || "", price: String(service.price), priceType: service.priceType, status: service.status });
    setError("");
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file || !form) return;
    if (!file.type.startsWith("image/")) { setError("Fadlan dooro image file ah."); input.value = ""; return; }
    if (file.size > 5 * 1024 * 1024) { setError("Sawirku waa inuu ka yaraadaa 5 MB."); input.value = ""; return; }
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) { setError("Cloudinary lama dejin. Hubi cloud name iyo upload preset-ka."); input.value = ""; return; }
    setError(""); setUploading(true);
    try {
      const data = new FormData(); data.append("file", file); data.append("upload_preset", uploadPreset);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok || !result.secure_url) throw new Error(result?.error?.message || "Sawirka lama upload-gareyn.");
      setForm((current) => current ? { ...current, imageUrl: result.secure_url } : current);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Sawirka lama upload-gareyn.");
    } finally { setUploading(false); input.value = ""; }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !form || uploading) return;
    const price = Number(form.price);
    if (!Number.isFinite(price) || price < 0) { setError("Fadlan geli qiime sax ah."); return; }
    setSaving(true); setError("");
    try {
      const response = await axios.put(`http://localhost:8000/api/services/${editing._id}`, { ...form, price }, { withCredentials: true });
      setServices((current) => current.map((service) => service._id === editing._id ? response.data.service : service));
      setEditing(null); setForm(null);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Adeegga lama cusboonaysiin." : "Adeegga lama cusboonaysiin.");
    } finally { setSaving(false); }
  }

  async function handleDeleteService(service: Service) {
    if (!window.confirm(`Ma hubtaa inaad tirtirayso adeegga ${service.serviceName}?`)) return;
    setDeletingId(service._id); setError("");
    try {
      await axios.delete(`http://localhost:8000/api/services/${service._id}`, { withCredentials: true });
      setServices((current) => current.filter((item) => item._id !== service._id));
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Adeegga lama tirtirin." : "Adeegga lama tirtirin.");
    } finally { setDeletingId(""); }
  }

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/services/my", {
        withCredentials: true,
      })
      .then((response) => {
        setServices(response.data.services || []);
      })
      .catch((err: unknown) => {
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.message || "Adeegyada lama soo helin."
            : "Waxbaa khaldamay."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">

      {/* Page Header */}
      <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-sky-700">
            Maamulka Laundry-ga
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Adeegyadayda
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Maamul oo la soco adeegyada iyo qiimayaasha Laundry-gaaga.
          </p>
        </div>

        <Link
          href="/owner-dashboard/service/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800"
        >
          <Plus size={18} />
          Ku dar adeeg cusub
        </Link>
      </header>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-sky-900" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && services.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-900">
            <Shirt size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Weli adeeg lama diiwaangelin
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Ku dar adeegyada Laundry-gaaga si macaamiishu u arkaan
            adeegyada aad bixiso iyo qiimahooda.
          </p>

          <Link
            href="/owner-dashboard/service/add"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-900 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-800"
          >
            <Plus size={18} />
            Diiwaangeli adeeg
          </Link>
        </div>
      )}

      {/* Services */}
      {!loading && !error && services.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Liiska adeegyada
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Wadarta adeegyada: {services.length}
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <article
                key={service._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {service.imageUrl && <img src={service.imageUrl} alt={`${service.serviceName} sawir`} className="h-44 w-full object-cover" />}
                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-slate-100 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-900">
                    <Shirt size={22} />
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      service.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {service.status === "active" ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <XCircle size={14} />
                    )}

                    {service.status === "active"
                      ? "Shaqaynaya"
                      : "Aan shaqaynayn"}
                  </span>
                </div>

                {/* Service Name */}
                <div className="space-y-5 p-5">
                  <div>
                    <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      <Tag size={14} />
                      Magaca adeegga
                    </p>

                    <h3 className="text-xl font-bold text-slate-900">
                      {service.serviceName}
                    </h3>
                  </div>

                  {/* Description */}
                  <div>
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      <FileText size={14} />
                      Faahfaahinta adeegga
                    </p>

                    <p className="min-h-[60px] text-sm leading-6 text-slate-600">
                      {service.description || "Faahfaahin lama gelin."}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <DollarSign size={14} />
                      Qiimaha adeegga
                    </p>

                    <p className="mt-2 text-2xl font-extrabold text-sky-900">
                      ${service.price.toLocaleString("en-US", {
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>

                  {/* Price Type */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
                      <Layers size={16} />
                      Nooca qiimaha
                    </p>

                    <span className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-bold text-sky-900">
                      {priceLabels[service.priceType]}
                    </span>
                  </div>
                  <div className="grid grid-cols-[1fr_auto] gap-2"><button type="button" onClick={() => startEditing(service)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"><Pencil size={16} /> Wax ka beddel</button><button type="button" onClick={() => void handleDeleteService(service)} disabled={deletingId === service._id} aria-label={`Tirtir ${service.serviceName}`} className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"><Trash2 size={16} />{deletingId === service._id ? "..." : "Tirtir"}</button></div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      {editing && form && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving && !uploading) { setEditing(null); setForm(null); setError(""); } }}><section role="dialog" aria-modal="true" aria-labelledby="edit-service-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"><header className="flex items-center justify-between border-b border-slate-100 p-5"><div><p className="text-xs font-bold uppercase tracking-wide text-sky-700">Maamulka Laundry-ga</p><h2 id="edit-service-title" className="mt-1 text-xl font-bold text-slate-900">Wax ka beddel adeegga</h2></div><button type="button" onClick={() => { setEditing(null); setForm(null); setError(""); }} disabled={saving || uploading} aria-label="Xir" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"><X className="h-5 w-5" /></button></header><form onSubmit={handleSave} className="space-y-4 p-5"><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Magaca adeegga<input required maxLength={100} value={form.serviceName} onChange={(event) => setForm({ ...form, serviceName: event.target.value })} className={inputClass} /></label><label className="text-sm font-semibold text-slate-700">Qiimaha<input required type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className={inputClass} /></label><label className="text-sm font-semibold text-slate-700">Nooca qiimaha<select value={form.priceType} onChange={(event) => setForm({ ...form, priceType: event.target.value as Service["priceType"] })} className={inputClass}><option value="per_item">Shay kasta</option><option value="per_kg">Kiilo kasta</option><option value="fixed">Qiime go'an</option></select></label><label className="text-sm font-semibold text-slate-700">Xaaladda<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as Service["status"] })} className={inputClass}><option value="active">Shaqaynaya</option><option value="inactive">Aan shaqaynayn</option></select></label><label className="text-sm font-semibold text-slate-700 sm:col-span-2">Faahfaahin<textarea rows={3} maxLength={1000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={inputClass} /></label><div className="sm:col-span-2"><p className="text-sm font-semibold text-slate-700">Sawirka adeegga</p><div className="mt-1.5 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-4">{form.imageUrl ? <img src={form.imageUrl} alt="Sawirka adeegga" className="h-24 w-32 rounded-lg object-cover" /> : <div className="flex h-24 w-32 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><ImagePlus /></div>}<p className="flex-1 text-sm text-slate-500">PNG, JPG ama WebP; ugu badnaan 5 MB.</p><input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" aria-label="Upload service image" /><button type="button" onClick={() => imageInputRef.current?.click()} disabled={saving || uploading} className="rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-60">{uploading ? "Waa la upload-gareynayaa..." : form.imageUrl ? "Beddel sawirka" : "Ku dar sawir"}</button>{form.imageUrl && <button type="button" onClick={() => setForm({ ...form, imageUrl: "" })} disabled={saving || uploading} className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-60">Ka saar sawirka</button>}</div></div></div>{error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}<div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={() => { setEditing(null); setForm(null); setError(""); }} disabled={saving || uploading} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-50">Ka noqo</button><button disabled={saving || uploading} className="rounded-xl bg-sky-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-60">{saving ? "Waa la kaydinayaa..." : "Kaydi isbeddellada"}</button></div></form></section></div>}
    </div>
  );
}
