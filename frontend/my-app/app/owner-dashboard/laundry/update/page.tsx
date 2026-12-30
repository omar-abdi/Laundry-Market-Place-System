"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowLeft, ImagePlus, Loader2 } from "lucide-react";

const weekdays = [
  { day: 0, label: "Sunday" },
  { day: 1, label: "Monday" },
  { day: 2, label: "Tuesday" },
  { day: 3, label: "Wednesday" },
  { day: 4, label: "Thursday" },
  { day: 5, label: "Friday" },
  { day: 6, label: "Saturday" },
];

export default function UpdateLaundryPage() {
  const [laundry, setLaundry] = useState<Record<string, string>>({});
  const [pickupDays, setPickupDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    axios.get("/api/owner-dashboard/laundry", { withCredentials: true })
      .then((response) => {
        const currentLaundry = response.data.laundry || response.data;
        setLaundry(currentLaundry);
        if (Array.isArray(currentLaundry.pickupDays)) {
          setPickupDays(currentLaundry.pickupDays);
        }
      })
      .catch((requestError) => setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Failed to load laundry" : "Something went wrong"))
      .finally(() => setLoading(false));
  }, []);

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setError("");
    setNotice("");
    if (!file.type.startsWith("image/")) {
      setError("Fadlan dooro image file ah.");
      input.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Sawirku waa inuu ka yaraadaa 5 MB.");
      input.value = "";
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) {
      setError("Cloudinary lama dejin. Hubi cloud name iyo upload preset-ka.");
      input.value = "";
      return;
    }

    setUploadingAvatar(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", uploadPreset);
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: data }
      );
      const result = await response.json();
      if (!response.ok || !result.secure_url) {
        throw new Error(result?.error?.message || "Sawirka lama upload-gareyn.");
      }

      setLaundry((current) => ({ ...current, avatar: result.secure_url }));
      setNotice("Sawirka waa la upload-gareeyay. Riix Save changes si aad u kaydiso.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Sawirka lama upload-gareyn.");
    } finally {
      setUploadingAvatar(false);
      input.value = "";
    }
  };

  const saveLaundry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const formValues = Object.fromEntries(new FormData(event.currentTarget).entries());
      const response = await axios.patch(
        "/api/owner-dashboard/laundry",
        { ...formValues, avatar: laundry.avatar || "", pickupDays },
        { withCredentials: true }
      );
      setLaundry(response.data.laundry);
      setNotice("Laundry information updated successfully.");
    } catch (requestError) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.message || "Failed to update laundry" : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="animate-spin text-sky-900" size={36} /></div>;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/owner-dashboard/laundry/getbylaundry" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600"><ArrowLeft size={16} /> Back to laundry</Link>
      <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-3xl font-extrabold text-sky-900">Update Laundry</h1>
        {notice && <p className="mt-5 rounded-xl bg-green-50 p-3 text-sm font-medium text-green-700">{notice}</p>}
        {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
        <form onSubmit={saveLaundry} className="mt-6 grid gap-4 sm:grid-cols-2">
          {([["laundryName", "Laundry name"], ["phone", "Phone"], ["email", "Email"], ["address", "Address"]] as const).map(([name, label]) => (
            <label key={name} className="grid gap-1.5 text-sm font-semibold text-slate-700">
              {label}
              <input name={name} defaultValue={laundry[name] || ""} required className="rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-sky-700" />
            </label>
          ))}
          <div className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
            <p>Laundry avatar</p>
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-4">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-sky-900">
                {laundry.avatar
                  ? <img src={laundry.avatar} alt="Laundry avatar preview" className="h-full w-full object-cover" />
                  : <ImagePlus className="h-8 w-8" />}
              </div>
              <p className="min-w-40 flex-1 text-xs font-normal text-slate-500">
                PNG, JPG ama WebP; ugu badnaan 5 MB.
              </p>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="sr-only"
                aria-label="Upload laundry avatar"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={saving || uploadingAvatar}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-60"
              >
                {uploadingAvatar ? "Uploading…" : laundry.avatar ? "Change image" : "Choose image"}
              </button>
            </div>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
            Description
            <textarea name="description" defaultValue={laundry.description || ""} rows={4} className="rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-sky-700" />
          </label>
          <fieldset className="grid gap-3 rounded-2xl border border-slate-200 p-4 sm:col-span-2">
            <legend className="px-1 text-sm font-bold text-slate-800">Pickup availability (Mogadishu time)</legend>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {weekdays.map(({ day, label }) => (
                <label key={day} className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={pickupDays.includes(day)}
                    onChange={(event) => setPickupDays((current) => event.target.checked
                      ? [...current, day].sort((a, b) => a - b)
                      : current.filter((value) => value !== day))}
                    className="h-4 w-4 rounded border-slate-300 text-sky-800 focus:ring-sky-700"
                  />
                  {label}
                </label>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                Opens at
                <input name="pickupStartTime" type="time" required defaultValue={laundry.pickupStartTime || "08:00"} className="rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-sky-700" />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                Closes at
                <input name="pickupEndTime" type="time" required defaultValue={laundry.pickupEndTime || "18:00"} className="rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-sky-700" />
              </label>
            </div>
          </fieldset>
          <button disabled={saving || uploadingAvatar} className="rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-60 sm:col-span-2">
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
