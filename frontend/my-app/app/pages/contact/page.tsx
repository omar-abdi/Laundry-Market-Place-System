"use client";

import { useState, type FormEvent } from "react";
import axios from "axios";
import { CheckCircle2, Loader2, Mail, MessageSquareText, Send } from "lucide-react";

type ContactForm = { name: string; email: string; subject: string; message: string };
const emptyForm: ContactForm = { name: "", email: "", subject: "", message: "" };
const inputClass = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10";

export default function ContactPage() {
  const [form, setForm] = useState<ContactForm>(emptyForm);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  // Foomkan wuxuu xogta u diraa contact endpoint-ka Resend ku xiran.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    setSent(false);
    try {
      await axios.post("http://localhost:8000/api/contact", {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSent(true);
      setForm(emptyForm);
    } catch (requestError: unknown) {
      setError(axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || "Fariinta lama diri karin. Fadlan mar kale isku day."
        : "Fariinta lama diri karin. Fadlan mar kale isku day.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-76px)] bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="rounded-3xl bg-sky-900 px-6 py-9 text-white shadow-lg sm:px-10 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Admin contact</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">La xiriir Admin-ka</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80 sm:text-base">Su’aal ama caawimo ma u baahan tahay? Fariin toos ah u dir admin-ka system-ka.</p>
        </header>

        <section className="mt-7 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-900"><MessageSquareText className="h-6 w-6" /></span>
            <h2 className="mt-5 text-xl font-bold text-slate-900">Admin-ka ula xiriir</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Nala wadaag su’aashaada, faahfaahinta order-ka ama wixii caawimo ah ee aad u baahan tahay.</p>
            <a href="mailto:omrcabdi0008@gmail.com" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-900 hover:underline"><Mail className="h-4 w-4" /> omrcabdi0008@gmail.com</a>
          </aside>

          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <h2 className="text-xl font-bold text-slate-900">Fariin noo soo dir</h2>
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            {sent && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />Fariintaada waa la diray. Mahadsanid.</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">Magaca<input required maxLength={100} autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Magacaaga" className={inputClass} /></label>
              <label className="text-sm font-semibold text-slate-700">Email<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="email@example.com" className={inputClass} /></label>
            </div>
            <label className="block text-sm font-semibold text-slate-700">Cinwaan<input required maxLength={150} value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="Maxaad noola soo xiriiraysaa?" className={inputClass} /></label>
            <label className="block text-sm font-semibold text-slate-700">Fariintaada<textarea required rows={6} maxLength={5000} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Halkan ku qor fariintaada..." className={inputClass} /></label>
            <button type="submit" disabled={sending} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {sending ? "Waa la dirayaa..." : "Dir fariinta"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
