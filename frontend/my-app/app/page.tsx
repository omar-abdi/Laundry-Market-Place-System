import Link from "next/link";
import { ArrowRight, Check, Clock3, MapPin, Shirt, Sparkles } from "lucide-react";

const washingImage = "https://images.unsplash.com/photo-1765021690395-978704a5eba3?auto=format&fit=crop&w=1400&q=85";
const ironingImage = "https://images.unsplash.com/photo-1765015981416-22180f61400a?auto=format&fit=crop&w=900&q=85";

const steps = [
  { icon: MapPin, title: "Dooro laundry kuu dhow", text: "Eeg laundries-ka iyo adeegyada kuu dhow." },
  { icon: Shirt, title: "Dooro adeegga", text: "Isbarbar dhig adeegyada iyo qiimayaasha." },
  { icon: Clock3, title: "Dalbo, kadib la soco", text: "Qabso pickup-kaaga oo la soco xaaladda dalabka." },
];

export default function HomePage() {
  return (
    <main className="bg-white text-slate-900">
      <section className="overflow-hidden bg-slate-50 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-sky-900">
              <Sparkles className="h-4 w-4" /> Laundry kuu fudud
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Dharkaaga nadiif. <span className="text-sky-800">Waqtigaagana kuu bannaan.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
              Ka hel laundry kuu dhow, dooro adeegga kugu habboon, kadibna si fudud u dalbo pickup.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/pages/laundries" className="inline-flex items-center gap-2 rounded-xl bg-sky-900 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-800">
                Raadi laundry <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/pages/services" className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-sky-300 hover:text-sky-900">
                Eeg adeegyada
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600">
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Adeegyo kala duwan</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> La socod dalab</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-2xl pb-7 pl-5 sm:pl-8">
            <div className="absolute -left-1 top-10 h-40 w-40 rounded-full bg-sky-200/60 blur-3xl" />
            <div className="relative h-[340px] overflow-hidden rounded-[2rem] bg-slate-200 shadow-xl sm:h-[440px]">
              <img src={washingImage} alt="Shaqaale xirfad leh oo dhar gelinaya mashiinka dhaqidda" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 rounded-xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:bottom-7 sm:left-7">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daryeel xirfad leh</p>
                <p className="mt-1 text-sm font-bold text-slate-900">Dhaqid nadiif ah, adeeg kuu dhow</p>
              </div>
            </div>
            <div className="absolute -bottom-1 right-0 w-40 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl sm:right-2 sm:w-56">
              <img src={ironingImage} alt="Shaqaale si xirfad leh u feeraynaya dhar nadiif ah" className="h-28 w-full object-cover sm:h-36" />
              <div className="px-3 py-2.5"><p className="text-xs font-bold text-slate-900">Feerayn hagaagsan</p><p className="mt-0.5 text-[11px] text-slate-500">Diyaar u ah in la xidho</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-800">Sida ay u shaqayso</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Saddex tallaabo oo fudud</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">Adeegga aad rabto hel oo dalabkaaga si sahlan u maamul.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-900"><Icon className="h-5 w-5" /></span>
                  <span className="text-sm font-bold text-slate-300">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-sky-950 px-5 py-6 text-white sm:flex-row sm:items-center sm:px-7">
            <div><h2 className="text-lg font-bold">Maanta adeeg laundry ayaad u baahan tahay?</h2><p className="mt-1 text-sm text-sky-100/80">Raadi laundry-ga kuu dhow oo eeg waxa uu bixiyo.</p></div>
            <Link href="/pages/laundries" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-sky-950 transition hover:bg-sky-50">Bilow <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 px-4 py-6 text-center text-xs text-slate-500 sm:px-6">
        Sawirrada dhaqidda iyo feeraynta: <a href="https://unsplash.com/photos/man-working-in-a-laundry-facility-o2MGTDXxzww" target="_blank" rel="noreferrer" className="font-semibold text-sky-800 hover:underline">Zoshua Colah</a> iyo <a href="https://unsplash.com/photos/man-ironing-clothes-in-a-laundry-service-CuyYYKpncj4" target="_blank" rel="noreferrer" className="font-semibold text-sky-800 hover:underline">Zoshua Colah</a> / Unsplash.
      </footer>
    </main>
  );
}
