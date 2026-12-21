
"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ImagePlus } from "lucide-react";

type PriceType = "per_item" | "per_kg" | "fixed";

export default function AddServicePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    serviceName: "",
    description: "",
    imageUrl: "",
    price: "",
    priceType: "per_item" as PriceType,
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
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
      setFormData((current) => ({ ...current, imageUrl: result.secure_url }));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Sawirka lama upload-gareyn.");
    } finally { setUploading(false); input.value = ""; }
  };

  // Xogta form-ka ayaa hal state lagu cusbooneysiinayaa
  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const numericPrice = Number(formData.price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError("Fadlan geli qiime sax ah.");
      return;
    }

    if (uploading) return;
    setSaving(true);

    try {
      await axios.post(
        "http://localhost:8000/api/services",
        {
          ...formData,
          price: numericPrice,
        },
        { withCredentials: true }
      );

      router.push("/owner-dashboard/service/myservice");

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 404) {
          setError("API-ga adeegyada lama helin. Dib u bilow backend server-ka, kadib mar kale isku day.");
        } else if (!err.response) {
          setError("Backend-ka lama gaari karo. Hubi in server-ku ka shaqaynayo port 8000.");
        } else {
          setError(err.response.data?.message || "Adeegga lama diiwaangelin.");
        }
      } else {
        setError("Waxbaa khaldamay. Mar kale isku day.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">

      <Link href="/owner-dashboard/service/myservice">
        ← Adeegyadayda
      </Link>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">

        <h1 className="mb-2 text-2xl font-bold">
          Diiwaangeli adeeg cusub
        </h1>

        <p className="mb-6 text-sm text-gray-500">
          Adeeggan waxaa lagu xiri doonaa Laundry-gaaga.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div>
            <label>Magaca adeegga</label>
            <input
              className="mt-2 w-full rounded-lg border p-3"
              name="serviceName"
              value={formData.serviceName}
              onChange={handleChange}
              placeholder="Tusaale: Dhar dhaqid"
              required
            />
          </div>

          <div>
            <label>Faahfaahin</label>
            <textarea
              className="mt-2 w-full rounded-lg border p-3"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Sharax adeegga"
              rows={4}
            />
          </div>

          <div>
            <label>Sawirka adeegga</label>
            <div className="mt-2 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-4">
              {formData.imageUrl ? <img src={formData.imageUrl} alt="Sawirka adeegga" className="h-24 w-32 rounded-lg object-cover" /> : <div className="flex h-24 w-32 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><ImagePlus /></div>}
              <div className="flex-1 text-sm text-slate-500">PNG, JPG ama WebP; ugu badnaan 5 MB.</div>
              <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" aria-label="Upload service image" />
              <button type="button" onClick={() => imageInputRef.current?.click()} disabled={uploading || saving} className="rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-60">{uploading ? "Waa la upload-gareynayaa..." : formData.imageUrl ? "Beddel sawirka" : "Ku dar sawir"}</button>
            </div>
          </div>

          <div>
            <label>Qiimaha</label>
            <input
              className="mt-2 w-full rounded-lg border p-3"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              placeholder="Tusaale: 5.00"
              required
            />
          </div>

          <div>
            <label>Nooca qiimaha</label>
            <select
              className="mt-2 w-full rounded-lg border p-3"
              name="priceType"
              value={formData.priceType}
              onChange={handleChange}
            >
              <option value="per_item">Shay kasta</option>
              <option value="per_kg">Kiilo kasta</option>
              <option value="fixed">Qiime go'an</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving || uploading}
            className="w-full rounded-lg bg-sky-900 p-3 font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Waa la kaydinayaa..." : "Diiwaangeli adeegga"}
          </button>

        </form>
      </div>
    </div>
  );
}
