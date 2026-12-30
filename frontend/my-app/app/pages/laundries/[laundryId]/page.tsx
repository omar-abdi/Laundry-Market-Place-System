
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import {
  ArrowLeft,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Shirt,
  UserRound,
} from "lucide-react";

import { useUserStore } from "@/app/userStore/user";
import { useOrderStore } from "@/app/orderStore/order";

type Laundry = {
  _id: string;
  laundryName: string;
  address: string;
  description?: string;
  avatar?: string;
  pickupDays?: number[];
  pickupStartTime?: string;
  pickupEndTime?: string;
  ownerId?: {
    fullName: string;
    phone: string;
    email?: string;
    address?: string;
    city?: string;
    country?: string;
  } | null;
};

type LaundryService = {
  _id: string;
  laundryId: string;
  serviceName: string;
  description?: string;
  imageUrl?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
};

type LaundryReview = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  customerId: { username?: string } | string;
};

type ReviewSummary = { count: number; averageRating: number };

const priceLabels = {
  per_item: "Per Item",
  per_kg: "Per KG",
  fixed: "Fixed Price",
};

const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function LaundryDetailsContent() {
  const { laundryId } = useParams<{ laundryId: string }>();

  const user = useUserStore((state) => state.user);
  const hasHydrated = useUserStore((state) => state.hasHydrated);
  const hydrateUser = useUserStore((state) => state.hydrateUser);

  const addToCart = useOrderStore((state) => state.addToCart);

  const [laundry, setLaundry] = useState<Laundry | null>(null);
  const [services, setServices] = useState<LaundryService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedServiceId, setAddedServiceId] = useState("");
  const [isOwner, setIsOwner] = useState(false);
  const [roleChecked, setRoleChecked] = useState(false);
  const [reviews, setReviews] = useState<LaundryReview[]>([]);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary>({ count: 0, averageRating: 0 });
  const [reviewError, setReviewError] = useState("");

  // Hydrate user
  useEffect(() => {
    hydrateUser();
  }, [hydrateUser]);

  // Check owner role
  useEffect(() => {
    if (!hasHydrated) return;

    if (!user) {
      setIsOwner(false);
      setRoleChecked(true);
      return;
    }

    let active = true;

    axios
      .get<{ isOwner: boolean }>(
        "/api/owner-dashboard/role-check",
        { withCredentials: true }
      )
      .then((response) => {
        if (active) {
          setIsOwner(response.data.isOwner);
        }
      })
      .catch(() => {
        if (active) {
          setIsOwner(false);
        }
      })
      .finally(() => {
        if (active) {
          setRoleChecked(true);
        }
      });

    return () => {
      active = false;
    };
  }, [hasHydrated, user]);

  // Fetch laundry and services
  useEffect(() => {
    if (!laundryId) return;

    let active = true;

    setLoading(true);
    setError("");

    Promise.all([
      axios.get(
        `/api/laundries/${laundryId}`
      ),
      axios.get(
        `/api/services?laundryId=${laundryId}`
      ),
    ])
      .then(([laundryResponse, servicesResponse]) => {
        if (!active) return;

        setLaundry(laundryResponse.data.laundry);
        setServices(servicesResponse.data.services || []);
      })
      .catch((requestError: unknown) => {
        if (!active) return;

        setError(
          axios.isAxiosError(requestError)
            ? requestError.response?.data?.message ||
                "Could not load laundry details."
            : "Could not load laundry details."
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [laundryId]);

  useEffect(() => {
    if (!laundryId) return;
    let active = true;
    axios.get<{ reviews: LaundryReview[]; summary: ReviewSummary }>(`/api/reviews/laundry/${laundryId}`)
      .then((response) => {
        if (!active) return;
        setReviews(response.data.reviews || []);
        setReviewSummary(response.data.summary || { count: 0, averageRating: 0 });
      })
      .catch((requestError: unknown) => {
        if (active) {
          setReviewError(axios.isAxiosError(requestError)
            ? requestError.response?.data?.message || "Qiimaynta lama soo qaadi karin."
            : "Qiimaynta lama soo qaadi karin.");
        }
      });
    return () => { active = false; };
  }, [laundryId]);

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-sky-900" />
      </div>
    );
  }

  // Error
  if (error || !laundry) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700"
        >
          {error || "Laundry not found."}
        </p>

        <Link
          href="/pages/laundries"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse laundries
        </Link>
      </main>
    );
  }

  const owner = laundry.ownerId;

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    laundry.address
  )}`;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Back link */}
        <Link
          href="/pages/laundries"
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-900"
        >
          <ArrowLeft className="h-4 w-4" />
          All laundries
        </Link>

        {/* Laundry information */}
        <section className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[1fr_1.2fr]">

          <div className="flex min-h-56 items-center justify-center bg-slate-100">
            {laundry.avatar ? (
              <img
                src={laundry.avatar}
                alt={`${laundry.laundryName} logo`}
                className="h-full max-h-96 w-full object-cover"
              />
            ) : (
              <Shirt className="h-12 w-12 text-sky-900" />
            )}
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">
              Laundry Details
            </p>

            <h1 className="mt-3 text-3xl font-extrabold text-sky-900">
              {laundry.laundryName}
            </h1>

            {laundry.description && (
              <p className="mt-4 text-sm leading-6 text-slate-600">
                {laundry.description}
              </p>
            )}

            <p className="mt-5 flex items-start gap-2.5 text-sm text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-900" />
              {laundry.address}
            </p>
            <p className="mt-3 text-sm font-semibold text-sky-900">
              Pickup availability: {(laundry.pickupDays?.length ? laundry.pickupDays : [0, 1, 2, 3, 4, 5, 6]).map((day) => weekdayNames[day]).join(", ")} · {laundry.pickupStartTime || "08:00"}–{laundry.pickupEndTime || "18:00"} (Mogadishu time)
            </p>
          </div>
        </section>

        {/* Owner and business contact information */}
        {owner && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-900">
                <UserRound className="h-5 w-5" />
              </span>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-900/70">
                  Business Information
                </p>

                <h2 className="text-xl font-extrabold text-sky-900">
                  Owner & Contact Details
                </h2>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">

              {/* Owner name */}
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Owner Name
                </p>

                <p className="mt-1 font-bold text-slate-900">
                  {owner.fullName}
                </p>
              </div>

              {/* Phone */}
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Phone className="h-4 w-4" />
                  Phone Number
                </p>

                {owner.phone ? (
                  <a
                    href={`tel:${owner.phone}`}
                    className="mt-1 inline-block font-bold text-sky-900 hover:underline"
                  >
                    {owner.phone}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">
                    Not provided
                  </p>
                )}
              </div>

              {/* Email */}
              {owner.email && (
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <Mail className="h-4 w-4" />
                    Email Address
                  </p>

                  <a
                    href={`mailto:${owner.email}`}
                    className="mt-1 inline-block break-all font-bold text-sky-900 hover:underline"
                  >
                    {owner.email}
                  </a>
                </div>
              )}

              {/* Laundry location */}
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <MapPin className="h-4 w-4" />
                  Laundry Location
                </p>

                <p className="mt-1 font-bold text-slate-900">
                  {laundry.address}
                </p>

                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-sm font-semibold text-sky-800 hover:underline"
                >
                  View on Google Maps
                </a>
              </div>

            </div>
          </section>
        )}

        {/* Laundry services */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">Customer feedback</p>
              <h2 className="mt-2 text-2xl font-extrabold text-sky-900">Reviews</h2>
            </div>
            <p className="text-sm font-semibold text-slate-600">
              {reviewSummary.count
                ? `${reviewSummary.averageRating.toFixed(1)} / 5 · ${reviewSummary.count} review${reviewSummary.count === 1 ? "" : "s"}`
                : "No reviews yet"}
            </p>
          </div>
          {reviewError ? (
            <p role="alert" className="mt-4 text-sm text-red-700">{reviewError}</p>
          ) : reviews.length > 0 ? (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {reviews.map((review) => {
                const reviewer = typeof review.customerId === "object" ? review.customerId.username : "Customer";
                return (
                  <li key={review._id} className="rounded-2xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-slate-900">{reviewer || "Customer"}</p>
                      <p className="font-bold text-amber-700" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                    </div>
                    {review.comment && <p className="mt-2 text-sm leading-6 text-slate-600">{review.comment}</p>}
                    <time className="mt-2 block text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</time>
                  </li>
                );
              })}
            </ul>
          ) : !reviewError && <p className="mt-4 text-sm text-slate-500">Qiimayn la heli karo weli ma jirto.</p>}
        </section>

        {/* Laundry services */}
        <section>

          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-900/70">
              What They Offer
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-sky-900 sm:text-3xl">
              Services and Prices
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Dooro adeegyada aad rabto; waxaad ka xaqiijin kartaa cart-ka.
            </p>
          </div>

          {services.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
              <Shirt className="mx-auto h-8 w-8 text-sky-900" />

              <h3 className="mt-3 font-bold text-sky-900">
                No active services listed yet
              </h3>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

              {services.map((service) => (
                <article
                  key={service._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >

                  {service.imageUrl && (
                    <img
                      src={service.imageUrl}
                      alt={`${service.serviceName} sawir`}
                      className="h-44 w-full object-cover"
                    />
                  )}

                  <div className="p-5">

                    <h3 className="text-lg font-bold text-sky-900">
                      {service.serviceName}
                    </h3>

                    {service.description && (
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {service.description}
                      </p>
                    )}

                    <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-slate-100 pt-4">

                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {priceLabels[service.priceType]}
                      </span>

                      <span className="text-xl font-extrabold text-sky-900">
                        {service.price.toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                          maximumFractionDigits: 2,
                        })}
                      </span>

                    </div>

                    {/* Add to cart */}
                    <button
                      hidden={isOwner || !roleChecked || !user}
                      type="button"
                      onClick={() => {
                        addToCart({
                          serviceId: service._id,
                          laundryId: service.laundryId || laundry._id,
                          laundryName: laundry.laundryName,
                          serviceName: service.serviceName,
                          description: service.description,
                          imageUrl: service.imageUrl,
                          price: service.price,
                          priceType: service.priceType,
                        });

                        setAddedServiceId(service._id);

                        window.setTimeout(() => {
                          setAddedServiceId("");
                        }, 1800);
                      }}
                      className="mt-5 w-full rounded-xl bg-sky-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-sky-800"
                    >
                      {addedServiceId === service._id
                        ? "Cart-ka waa lagu daray ✓"
                        : "Ku dar cart-ka"}
                    </button>

                  </div>
                </article>
              ))}

            </div>
          )}

          {/* Cart link */}
          <Link
            hidden={isOwner || !roleChecked || !user}
            href="/pages/cart"
            className="mt-6 inline-flex rounded-xl border border-sky-900 px-5 py-3 text-sm font-bold text-sky-900 transition hover:bg-sky-50"
          >
            Eeg cart-ka
          </Link>

        </section>
      </div>
    </main>
  );
}

export default function LaundryDetailsPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-sky-900" /></div>}>
      <LaundryDetailsContent />
    </Suspense>
  );
}
