"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  CalendarDays,
  BriefcaseBusiness,
  Hash,
  VenusAndMars,
  Globe,
  Loader2,
} from "lucide-react";
import axios from "axios";
import { useUserStore } from "@/app/userStore/user";

type OwnerProfileType = {
  userId: {
    username: string;
    email: string;
    isActive: boolean;
    createdAt: string;
    avatar?: string;
  };
  ownerCode: string;
  fullName: string;
  phone: string;
  email?: string;
  gender?: string;
  address: string;
  city: string;
  country: string;
  status: "active" | "inactive";
};

/* ---------- Small reusable component (outside the main component) ---------- */
function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string;
}) {
  return (
    <div className="group flex min-w-0 items-start gap-4 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 transition hover:border-slate-300 hover:bg-white hover:shadow-sm sm:p-5">
      <div className="shrink-0 rounded-xl bg-white p-3 text-sky-900 shadow-sm transition group-hover:bg-sky-900 group-hover:text-slate-50">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1.5 break-words text-base font-bold text-sky-900">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ active, text }: { active: boolean; text: string }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-bold capitalize ${
        active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? "bg-green-500" : "bg-red-500"
        }`}
      />
      {text}
    </span>
  );
}

export default function OwnerProfile() {
  const updateCurrentUser = useUserStore((state) => state.updateCurrentUser);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [owner, setOwner] = useState<OwnerProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");
  const [form, setForm] = useState({ username: "", email: "", avatar: "" });

  // Laundry logo upload-ka oo kale, sawirka Cloudinary ayuu ku kaydsadaa ka hor Save.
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

  // Foomka owner-ku wuxuu wax ka beddelaa xogta user-ka ee global store-ka.
  function startEditing() {
    if (!owner) return;
    setForm({
      username: owner.userId.username,
      email: owner.userId.email,
      avatar: owner.userId.avatar || "",
    });
    setSaveError("");
    setSaved(false);
    setEditing(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!owner) return;
    setSaving(true);
    setSaveError("");
    setSaved(false);
    try {
      const updatedUser = await updateCurrentUser({
        username: form.username.trim(),
        email: form.email.trim(),
        avatar: form.avatar,
      });
      setOwner({
        ...owner,
        userId: { ...owner.userId, username: updatedUser.username, email: updatedUser.email, avatar: updatedUser.avatar },
      });
      setEditing(false);
      setSaved(true);
    } catch (requestError) {
      setSaveError(requestError instanceof Error ? requestError.message : "Profile update failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const getProfile = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8000/api/owner-dashboard/profile",
          { withCredentials: true }
        );

        setOwner(response.data.owner || response.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setError(error.response?.data?.message || "Failed to load profile");
        } else {
          setError("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    getProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center rounded-3xl bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-sky-900" />
      </div>
    );
  }

  if (error || !owner) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold text-red-700">{error || "Profile not found"}</p>
      </div>
    );
  }

  const user = owner.userId;

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/60">
          <div className="relative overflow-hidden bg-sky-900 px-6 pb-16 pt-8 sm:px-9 sm:pt-10">
            <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full border border-white/10" />
            <div className="absolute -right-2 -top-16 h-44 w-44 rounded-full border border-white/10" />
            <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-slate-50/70">Owner profile</p>
            <h1 className="relative mt-2 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">Your account and business details</h1>
          </div>

          <div className="px-6 pb-6 sm:px-9">
            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-slate-50 text-sky-900 shadow-md sm:h-28 sm:w-28">
                  {user.avatar ? <img src={user.avatar} alt="Owner profile picture" className="h-full w-full rounded-2xl object-cover" /> : <UserRound className="h-12 w-12 sm:h-14 sm:w-14" />}
                </div>

                <div className="min-w-0 pb-1">
                  <h2 className="break-words text-2xl font-extrabold tracking-tight text-sky-900 sm:text-3xl">
                    {owner.fullName}
                  </h2>
                  <p className="text-sm text-slate-500">Laundry Owner</p>
                  <p className="mt-1 text-xs font-bold tracking-wide text-sky-900">
                    {owner.ownerCode}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge active={owner.status === "active"} text={owner.status} />
                <button type="button" onClick={startEditing} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-sky-900 hover:bg-slate-50">Edit profile</button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <section className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-1">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-5">
              <div className="rounded-xl bg-slate-50 p-3 text-sky-900">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-sky-900">
                  User Account
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Your registered account details
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <InfoItem
                icon={UserRound}
                label="Username"
                value={user?.username}
              />
              <InfoItem icon={Mail} label="User Email" value={user?.email} />
              <InfoItem
                icon={ShieldCheck}
                label="Account Status"
                value={user?.isActive ? "Active" : "Inactive"}
              />
              <InfoItem
                icon={CalendarDays}
                label="Account Created"
                value={
                  user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : undefined
                }
              />
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-5">
              <div className="rounded-xl bg-slate-50 p-3 text-sky-900 ">
                <BriefcaseBusiness className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-sky-900">
                  Owner Information
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Your personal and business owner details
                </p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <InfoItem icon={Hash} label="Owner Code" value={owner.ownerCode} />
              <InfoItem
                icon={UserRound}
                label="Full Name"
                value={owner.fullName}
              />
              <InfoItem icon={Phone} label="Phone Number" value={owner.phone} />
              <InfoItem icon={Mail} label="Owner Email" value={owner.email} />
              <InfoItem
                icon={VenusAndMars}
                label="Gender"
                value={owner.gender}
              />
              <InfoItem icon={MapPin} label="Address" value={owner.address} />
              <InfoItem icon={MapPin} label="City" value={owner.city} />
              <InfoItem icon={Globe} label="Country" value={owner.country} />
            </div>

            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div>
                <p className="text-sm font-bold text-sky-900">
                  Owner Account Status
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Current owner profile status
                </p>
              </div>

              <StatusBadge
                active={owner.status === "active"}
                text={owner.status}
              />
            </div>
          </section>
        </div>
        {saved && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">Profile-ka waa la cusboonaysiiyay.</p>}
        {editing && (
          <form onSubmit={handleSave} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-sky-900">Edit profile</h2>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 text-sky-900">{form.avatar ? <img src={form.avatar} alt="Profile picture preview" className="h-full w-full object-cover" /> : <UserRound className="h-10 w-10" />}</div>
              <div><input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" aria-label="Upload profile picture" /><button type="button" disabled={uploadingAvatar || saving} onClick={() => avatarInputRef.current?.click()} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60">{uploadingAvatar ? "Uploading…" : form.avatar ? "Change profile picture" : "Upload profile picture"}</button><p className="mt-1 text-xs text-slate-500">PNG, JPG ama WebP; ugu badnaan 5 MB.</p>{avatarMessage && <p role="status" className="mt-1 text-xs text-emerald-700">{avatarMessage}</p>}</div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">Username<input required maxLength={100} value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label>
              <label className="text-sm font-semibold text-slate-700">Email<input required type="email" maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label>
            </div>
            {saveError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{saveError}</p>}
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">Cancel</button>
              <button type="submit" disabled={saving || uploadingAvatar} className="rounded-xl bg-sky-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
            </div>
          </form>
        )}
    </div>
  );
}
