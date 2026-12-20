"use client";

import axios from "axios";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useUserStore } from "@/app/userStore/user";

type UserProfile = {
  username: string;
  email: string;
  phone?: string;
  address?: string;
  gender?: "male" | "female" | "other";
  avatar?: string;
  isAdmin: boolean;
  isActive?: boolean;
};

export default function ProfilePage() {
  const updateCurrentUser = useUserStore((state) => state.updateCurrentUser);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");
  const [form, setForm] = useState({ username: "", email: "", phone: "", address: "", avatar: "" });

  // Sawirka Cloudinary ayaan upload-gareynaa, URL-kiisana foomka ayaan ku haynaa ilaa Save la riixo.
  async function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setSaveError("");
    setAvatarMessage("");

    if (!file.type.startsWith("image/")) {
      setSaveError("Fadlan dooro image file ah.");
      input.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSaveError("Sawirku waa inuu ka yaraadaa 5 MB.");
      input.value = "";
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) {
      setSaveError("Cloudinary lama dejin. Hubi cloud name iyo upload preset-ka.");
      input.value = "";
      return;
    }

    setUploadingAvatar(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", uploadPreset);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok || !result.secure_url) throw new Error(result?.error?.message || "Sawirka lama upload-gareyn.");
      setForm((current) => ({ ...current, avatar: result.secure_url }));
      setAvatarMessage("Sawirka waa la upload-gareeyay. Riix Save changes si aad u kaydiso.");
    } catch (uploadError) {
      setSaveError(uploadError instanceof Error ? uploadError.message : "Sawirka lama upload-gareyn.");
    } finally {
      setUploadingAvatar(false);
      input.value = "";
    }
  }

  function startEditing() {
    if (!user) return;
    setForm({ username: user.username, email: user.email, phone: user.phone || "", address: user.address || "", avatar: user.avatar || "" });
    setSaveError("");
    setSaved(false);
    setEditing(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    setSaved(false);
    try {
      const updatedUser = await updateCurrentUser({
        username: form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        avatar: form.avatar,
      });
      setUser(updatedUser);
      setEditing(false);
      setSaved(true);
    } catch (requestError) {
      setSaveError(requestError instanceof Error ? requestError.message : "Profile update failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const response = await axios.get<{ user: UserProfile }>(
          "http://localhost:8000/api/auth/me",
          { withCredentials: true }
        );

        if (active) {
          setUser(response.data.user);
        }
      } catch (requestError) {
        if (active) {
          const message = axios.isAxiosError(requestError)
            ? requestError.response?.data?.message
            : null;

          setError(
            typeof message === "string"
              ? message
              : "Unable to load your profile. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchProfile();

    return () => {
      active = false;
    };
  }, []);

  // Backend-ku wuxuu magaca ku soo celiyaa username field-kiisa.
 const initial = user?.username?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/70 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 px-6 py-8 text-white shadow-xl shadow-slate-900/10 sm:px-9 sm:py-10">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="absolute -bottom-28 right-1/3 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="relative">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-200">
              Account
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              My profile
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              View your account information and profile status.
            </p>
          </div>
        </header>

        {loading ? (
          <section
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/[0.04] sm:p-8"
            role="status"
            aria-label="Loading profile"
          >
            <div className="flex animate-pulse items-center gap-5">
              <div className="h-20 w-20 rounded-full bg-slate-100" />
              <div className="flex-1 space-y-3">
                <div className="h-5 w-48 rounded bg-slate-100" />
                <div className="h-4 w-64 max-w-full rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-8 grid animate-pulse gap-4 sm:grid-cols-2">
              <div className="h-24 rounded-2xl bg-slate-100" />
              <div className="h-24 rounded-2xl bg-slate-100" />
              <div className="h-24 rounded-2xl bg-slate-100" />
              <div className="h-24 rounded-2xl bg-slate-100" />
            </div>
          </section>
        ) : error ? (
          <section
            className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-lg shadow-slate-900/[0.04]"
            role="alert"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v4m0 4h.01M10.3 3.9 1.8 18.5A1.7 1.7 0 0 0 3.3 21h17.4a1.7 1.7 0 0 0 1.5-2.5L13.7 3.9a2 2 0 0 0-3.4 0Z"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Profile unavailable
            </h2>
            <p className="mt-2 text-sm text-slate-500">{error}</p>
          </section>
        ) : user ? (
          <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg shadow-slate-900/[0.05]">
            <div className="flex flex-col gap-5 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-3xl font-bold text-white shadow-lg shadow-blue-600/20 ring-4 ring-blue-50">
                {user.avatar ? <img src={user.avatar} alt="Profile picture" className="h-full w-full rounded-full object-cover" /> : initial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                  Your account
                </p>
                <h2 className="mt-1 break-words text-2xl font-bold text-slate-900">
                  {user.username}
                </h2>
                <p className="mt-1 break-all text-sm text-slate-500">
                  {user.email}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 sm:justify-end">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    user.isAdmin
                      ? "bg-violet-50 text-violet-700 ring-1 ring-violet-200"
                      : "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                  }`}
                >
                  {user.isAdmin ? "Administrator" : "Customer"}
                </span>
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    user.isActive
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                      : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                  }`}
                >
                  {user.isActive ? "Active" : "Inactive"}
                </span>
                <button type="button" onClick={startEditing} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200">Edit profile</button>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-900">
                  Profile information
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your account details associated with Laundry Marketplace.
                </p>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Full name
                  </dt>
                  <dd className="mt-2 break-words font-semibold text-slate-900">
                    {user.username}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Email address
                  </dt>
                  <dd className="mt-2 break-all font-semibold text-slate-900">
                    {user.email}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Phone number
                  </dt>
                  <dd className="mt-2 break-words font-semibold text-slate-900">
                    {user.phone || "Not added"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Address
                  </dt>
                  <dd className="mt-2 break-words font-semibold text-slate-900">
                    {user.address || "Not added"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Gender
                  </dt>
                  <dd className="mt-2 capitalize font-semibold text-slate-900">
                    {user.gender || "Not added"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Account type
                  </dt>
                  <dd className="mt-2 font-semibold text-slate-900">
                    {user.isAdmin ? "Administrator" : "Customer"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Account status
                  </dt>
                  <dd className="mt-2 font-semibold text-slate-900">
                    {user.isActive ? "Active" : "Inactive"}
                  </dd>
                </div>
              </dl>
              {saved && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">Profile-ka waa la cusboonaysiiyay.</p>}
              {editing && (
                <form onSubmit={handleSave} className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
                  <h3 className="text-lg font-bold text-slate-900">Edit profile</h3>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-2xl font-bold text-blue-800">{form.avatar ? <img src={form.avatar} alt="Profile picture preview" className="h-full w-full object-cover" /> : initial}</div>
                    <div><input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" aria-label="Upload profile picture" /><button type="button" disabled={uploadingAvatar || saving} onClick={() => avatarInputRef.current?.click()} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60">{uploadingAvatar ? "Uploading…" : form.avatar ? "Change profile picture" : "Upload profile picture"}</button><p className="mt-1 text-xs text-slate-500">PNG, JPG ama WebP; ugu badnaan 5 MB.</p>{avatarMessage && <p role="status" className="mt-1 text-xs text-emerald-700">{avatarMessage}</p>}</div>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-semibold text-slate-700">Full name<input required maxLength={100} value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500" /></label>
                    <label className="text-sm font-semibold text-slate-700">Email address<input required type="email" maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500" /></label>
                    <label className="text-sm font-semibold text-slate-700">Phone number<input type="tel" maxLength={30} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500" /></label>
                    <label className="text-sm font-semibold text-slate-700">Address<input maxLength={250} value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500" /></label>
                  </div>
                  {saveError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{saveError}</p>}
                  <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button type="button" onClick={() => setEditing(false)} className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700">Cancel</button>
                    <button type="submit" disabled={saving || uploadingAvatar} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
                  </div>
                </form>
              )}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
