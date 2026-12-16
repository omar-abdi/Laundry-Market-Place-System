"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, Mail, MapPin, Phone, Shirt } from "lucide-react";
import { useUserStore } from "@/app/userStore/user";

type Laundry = {
  _id: string;
  laundryName: string;
  phone: string;
  email: string;
  address: string;
  description?: string;
  avatar?: string;
};

type LaundryService = {
  _id: string;
  serviceName: string;
  description?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
};

// Xogta foomka order-ka ee macmiilku buuxinayo.
type OrderForm = {
  quantity: string;
  scheduledAt: string;
  phone: string;
  address: string;
  notes: string;
};

const priceLabels: Record<LaundryService["priceType"], string> = {
  per_item: "per item",
  per_kg: "per kg",
  fixed: "fixed price",
};

export default function LaundryDetailsPage() {
  const { laundryId } = useParams<{ laundryId: string }>();
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const [laundry, setLaundry] = useState<Laundry | null>(null);
  const [services, setServices] = useState<LaundryService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Adeegga la doortay ayaa go'aamiya qiimaha iyo unit-ka tirada.
  const [selectedService, setSelectedService] = useState<LaundryService | null>(null);
  // Xogta xiriirka waxaa laga soo qaataa profile-ka haddii ay hore ugu jirto.
  const [orderForm, setOrderForm] = useState<OrderForm>({
    quantity: "1",
    scheduledAt: "",
    phone: user?.phone || "",
    address: user?.address || "",
    notes: "",
  });
  // Xaaladahani waxay muujiyaan dirista order-ka iyo jawaabta server-ka.
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [createdOrderId, setCreatedOrderId] = useState("");

  useEffect(() => {
    if (!user && laundryId) {
      const detailsPath = `/pages/laundries/${laundryId}`;
      router.replace(`/pages/login?redirect=${encodeURIComponent(detailsPath)}`);
    }
  }, [user, laundryId, router]);

  useEffect(() => {
    if (!laundryId || !user) return;

    Promise.all([
      axios.get(`http://localhost:8000/api/laundries/${laundryId}`),
      axios.get(`http://localhost:8000/api/services?laundryId=${laundryId}`),
    ])
      .then(([laundryResponse, servicesResponse]) => {
        setLaundry(laundryResponse.data.laundry);
        setServices(servicesResponse.data.services || []);
      })
      .catch((requestError: unknown) => {
        setError(
          axios.isAxiosError(requestError)
            ? requestError.response?.data?.message || "Could not load laundry details."
            : "Could not load laundry details."
        );
      })
      .finally(() => setLoading(false));
  }, [laundryId, user]);

  // Wadarta halkan waa hordhac; backend-ku isagaa qiimaha rasmiga ah xisaabiya.
  const orderTotal = selectedService
    ? selectedService.price * Number(orderForm.quantity || 0)
    : 0;

  // U dir xogta adeegga la doortay backend-ka si order loo abuuro.
  async function handleOrderSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOrderError("");
    setCreatedOrderId("");

    if (!selectedService) {
      setOrderError("Fadlan marka hore dooro adeeg.");
      return;
    }

    const quantity = Number(orderForm.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setOrderError("Tiradu waa inay ka weyn tahay eber.");
      return;
    }

    if (selectedService.priceType === "fixed" && quantity !== 1) {
      setOrderError("Adeeggan qiimihiisu waa go'an yahay, tiraduna waa inay noqotaa 1.");
      return;
    }

    // Hubi waqtiga ka hor ISO conversion si input madhan uusan qalad u dhalin.
    const selectedPickupTime = new Date(orderForm.scheduledAt);
    if (!orderForm.scheduledAt || Number.isNaN(selectedPickupTime.getTime()) || selectedPickupTime <= new Date()) {
      setOrderError("Fadlan dooro waqti pickup oo mustaqbalka ah.");
      return;
    }

    try {
      setSubmittingOrder(true);
      // Cookie-ga login-ka ayaa backend-ka u caddeynaya cidda order-ka samaynaysa.
      const response = await axios.post(
        "http://localhost:8000/api/orders",
        {
          serviceId: selectedService._id,
          quantity,
          scheduledAt: selectedPickupTime.toISOString(),
          phone: orderForm.phone.trim(),
          address: orderForm.address.trim(),
          notes: orderForm.notes.trim(),
        },
        { withCredentials: true }
      );

      // Lambarka order-ka ayaan u muujinaynaa macmiilka marka la abuuro.
      setCreatedOrderId(response.data.order._id);
    } catch (requestError: unknown) {
      // Khaladka backend-ka ayaa la tusayaa si macmiilku u ogaado waxa qaldamay.
      setOrderError(
        axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || "Dalabka lama dirin. Fadlan mar kale isku day."
          : "Dalabka lama dirin. Fadlan mar kale isku day."
      );
    } finally {
      setSubmittingOrder(false);
    }
  }

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>;
  }

  if (error || !laundry) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">{error || "Laundry not found."}</p>
        <Link href="/pages/laundries" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-900"><ArrowLeft className="h-4 w-4" /> Browse laundries</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <Link href="/pages/laundries" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-900 transition hover:text-sky-700">
          <ArrowLeft className="h-4 w-4" /> All laundries
        </Link>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid lg:grid-cols-[1fr_1.2fr]">
            <div className="flex min-h-64 items-center justify-center bg-slate-100 lg:min-h-80">
              {laundry.avatar ? (
                <img src={laundry.avatar} alt={`${laundry.laundryName} logo`} className="h-full max-h-96 w-full object-cover" />
              ) : (
                <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-sky-900 shadow-sm"><Shirt className="h-10 w-10" /></span>
              )}
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Laundry details</p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-sky-900 sm:text-4xl">{laundry.laundryName}</h1>
              {laundry.description && <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">{laundry.description}</p>}
              <div className="mt-6 space-y-3 text-sm text-slate-600">
                <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-900" />{laundry.address}</p>
                <a href={`tel:${laundry.phone}`} className="flex items-center gap-2.5 hover:text-sky-900"><Phone className="h-4 w-4 text-sky-900" />{laundry.phone}</a>
                <a href={`mailto:${laundry.email}`} className="flex items-center gap-2.5 break-all hover:text-sky-900"><Mail className="h-4 w-4 shrink-0 text-sky-900" />{laundry.email}</a>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">What they offer</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-sky-900 sm:text-3xl">Services and prices</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Compare the available services and their pricing before contacting the laundry.</p>
          </div>

          {services.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
              <Shirt className="mx-auto h-8 w-8 text-sky-900" />
              <h3 className="mt-3 font-bold text-sky-900">No active services listed yet</h3>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {services.map((service) => (
                <article key={service._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="text-lg font-bold text-sky-900">{service.serviceName}</h3>
                  {service.description && <p className="mt-2 text-sm leading-6 text-slate-600">{service.description}</p>}
                  <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{priceLabels[service.priceType]}</span>
                    <span className="text-xl font-extrabold text-sky-900">{service.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>
                  </div>
                  {/* Badhankani wuxuu service-ka u doortaa order-ka. */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedService(service);
                      setOrderForm((current) => ({ ...current, quantity: "1" }));
                      setOrderError("");
                      setCreatedOrderId("");
                    }}
                    className={`mt-5 w-full rounded-xl px-4 py-3 text-sm font-bold transition ${
                      selectedService?._id === service._id
                        ? "bg-emerald-700 text-white"
                        : "bg-sky-900 text-white hover:bg-sky-800"
                    }`}
                  >
                    {selectedService?._id === service._id ? "Adeeggan waa la doortay" : "Dooro adeeggan"}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Foomka order-ku wuxuu muuqdaa marka macmiilku service doorto. */}
        {selectedService && (
          <section id="order-form" className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6 border-b border-slate-100 pb-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Dalabkaaga</p>
              <h2 className="mt-2 text-2xl font-extrabold text-sky-900">{selectedService.serviceName}</h2>
              <p className="mt-2 text-sm text-slate-600">
                Qiime: {selectedService.price.toLocaleString("en-US", { maximumFractionDigits: 2 })} / {priceLabels[selectedService.priceType]}
              </p>
            </div>

            {/* Markuu dalabku guuleysto, muuji xaaladda bilowga iyo aqoonsigiisa. */}
            {createdOrderId ? (
              <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                <h3 className="font-bold">Dalabkaaga waa la diray!</h3>
                <p className="mt-1 text-sm">Xaaladda dalabku waa sugaya (pending).</p>
                <p className="mt-2 break-all text-xs">Lambarka dalabka: {createdOrderId}</p>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-5">
                {/* Tirada waa xabbo ama kiilo; qiime go'an wuxuu isticmaalaa hal unit. */}
                <div>
                  <label htmlFor="order-quantity" className="mb-2 block text-sm font-semibold text-slate-700">
                    {selectedService.priceType === "per_kg" ? "Tirada (kiilo)" : selectedService.priceType === "per_item" ? "Tirada (xabbo)" : "Tirada"}
                  </label>
                  <input
                    id="order-quantity"
                    type="number"
                    min={selectedService.priceType === "fixed" ? "1" : "0.1"}
                    step={selectedService.priceType === "per_kg" ? "0.1" : "1"}
                    value={orderForm.quantity}
                    onChange={(event) => setOrderForm({ ...orderForm, quantity: event.target.value })}
                    disabled={selectedService.priceType === "fixed"}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10 disabled:bg-slate-100"
                  />
                </div>

                {/* Waqtiga pickup-ka waa inuu ka dambeeyaa waqtiga hadda. */}
                <div>
                  <label htmlFor="scheduled-at" className="mb-2 block text-sm font-semibold text-slate-700">Waqtiga pickup-ka</label>
                  <input
                    id="scheduled-at"
                    type="datetime-local"
                    value={orderForm.scheduledAt}
                    onChange={(event) => setOrderForm({ ...orderForm, scheduledAt: event.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10"
                  />
                </div>

                {/* Xogtan order-ka ayaa snapshot ahaan ugu kaydinaya backend-ku. */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="order-phone" className="mb-2 block text-sm font-semibold text-slate-700">Telefoonka</label>
                    <input
                      id="order-phone"
                      type="tel"
                      value={orderForm.phone}
                      onChange={(event) => setOrderForm({ ...orderForm, phone: event.target.value })}
                      required
                      autoComplete="tel"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10"
                    />
                  </div>
                  <div>
                    <label htmlFor="order-address" className="mb-2 block text-sm font-semibold text-slate-700">Cinwaanka pickup-ka</label>
                    <input
                      id="order-address"
                      type="text"
                      value={orderForm.address}
                      onChange={(event) => setOrderForm({ ...orderForm, address: event.target.value })}
                      required
                      autoComplete="street-address"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10"
                    />
                  </div>
                </div>

                {/* Notes waa ikhtiyaari, sida codsi gaar ah ama tilmaamo pickup. */}
                <div>
                  <label htmlFor="order-notes" className="mb-2 block text-sm font-semibold text-slate-700">Faahfaahin kale (ikhtiyaari)</label>
                  <textarea
                    id="order-notes"
                    rows={3}
                    maxLength={1000}
                    value={orderForm.notes}
                    onChange={(event) => setOrderForm({ ...orderForm, notes: event.target.value })}
                    placeholder="Ku dar tilmaamo gaar ah haddii loo baahdo"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-900/10"
                  />
                </div>

                {/* Tus wadarta hordhaca ah ka hor inta aan order-ka la dirin. */}
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-4">
                  <span className="text-sm font-semibold text-slate-600">Wadarta hordhaca ah</span>
                  <span className="text-xl font-extrabold text-sky-900">{orderTotal.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>
                </div>

                {/* Khaladaadka API-ga waxaa lagu soo bandhigaa foomka korkiisa. */}
                {orderError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{orderError}</p>}

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-sky-800 disabled:opacity-60"
                >
                  {submittingOrder && <Loader2 className="h-4 w-4 animate-spin" />}
                  {submittingOrder ? "Dalabka waa la dirayaa…" : "Xaqiiji dalabka"}
                </button>
              </form>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
