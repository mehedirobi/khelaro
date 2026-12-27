import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  ImageOff,
  MapPin,
  RefreshCw,
  Star,
  Trophy,
  Users,
  Layers,
  AlertCircle,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const containerClass = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

const buttonClass =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600";

const cardClass =
  "rounded-[24px] border border-slate-200/80 bg-white shadow-[0_8px_30px_-18px_rgba(15,23,42,0.16)]";

const cleanText = (value) =>
  typeof value === "string" ? value.trim() : "";

const numberOrNull = (value) => {
  if (
    value == null ||
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && !value.trim())
  ) {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
};

function HeroImage({ src, name }) {
  const [status, setStatus] = useState(src ? "loading" : "error");

  return (
    <div className="relative isolate aspect-[4/3] overflow-hidden rounded-[24px] bg-slate-100 sm:aspect-[16/10] lg:aspect-[1.65]">
      {status !== "error" ? (
        <img
          src={src}
          alt={`${name} turf`}
          fetchPriority="high"
          decoding="async"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-500">
          <ImageOff size={30} strokeWidth={1.5} />
          <span className="text-sm">Turf image unavailable</span>
        </div>
      )}

      {status === "loading" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-slate-200 motion-reduce:animate-none"
        />
      )}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
        <Icon size={19} strokeWidth={1.8} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold leading-5 text-slate-900">
          {value}
        </p>
      </div>
    </div>
  );
}

function TurfLoading() {
  return (
    <main className="min-h-screen bg-[#f7f9f8] py-8">
      <div className={containerClass} role="status" aria-label="Loading turf details">
        <div className="animate-pulse motion-reduce:animate-none">
          <div className="h-5 w-36 rounded-lg bg-slate-200" />
          <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]">
            <div>
              <div className="aspect-[4/3] rounded-[24px] bg-slate-200 sm:aspect-[16/10] lg:aspect-[1.65]" />
              <div className={`${cardClass} mt-6 p-6`}>
                <div className="h-8 w-2/3 rounded-lg bg-slate-200" />
                <div className="mt-4 h-4 w-1/2 rounded bg-slate-100" />
                <div className="mt-8 h-20 rounded-xl bg-slate-100" />
              </div>
            </div>
            <div className={`${cardClass} h-72 p-6`}>
              <div className="h-8 w-32 rounded bg-slate-200" />
              <div className="mt-8 h-12 rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function TurfError({ message, onRetry }) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#f7f9f8] px-4 py-12">
      <div className={`${cardClass} w-full max-w-md p-7 text-center sm:p-9`}>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle size={27} />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
          Turf unavailable
        </h1>
        <p role="alert" className="mt-2 text-sm leading-6 text-slate-600">
          {message}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onRetry} className={buttonClass}>
            <RefreshCw size={16} /> Try again
          </button>
          <Link
            to="/turfs"
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={16} /> All turfs
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function TurfDetails() {
  const { id, turfId, slug } = useParams();
  // React Router already decodes route parameters.
  const identifier = String(id || turfId || slug || "").trim();

  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const controller = new AbortController();

    async function loadTurf() {
      setLoading(true);
      setError("");
      setTurf(null);

      try {
        if (!identifier) throw new Error("Invalid turf ID.");

        const response = await fetch(
          `${API_URL}/turfs/${encodeURIComponent(identifier)}`,
          { signal: controller.signal }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            typeof data?.message === "string"
              ? data.message
              : "Unable to load this turf."
          );
        }

        const item = data?.turf ?? data?.data ?? data;

        if (!item || typeof item !== "object" || Array.isArray(item)) {
          throw new Error("Invalid turf data received from server.");
        }

        if (!controller.signal.aborted) setTurf(item);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err.message || "Failed to load turf details.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadTurf();
    return () => controller.abort();
  }, [identifier, retry]);

  if (loading) return <TurfLoading />;

  if (!turf) {
    return (
      <TurfError
        message={error || "The requested turf could not be found."}
        onRetry={() => {
          setLoading(true);
          setRetry((value) => value + 1);
        }}
      />
    );
  }

  const name = cleanText(turf.name) || "Unnamed Turf";
  const actualId = String(
    turf._id || turf.id || turf.turfId || identifier
  ).trim();

  const image = cleanText(turf.image);
  const location = cleanText(turf.location) || cleanText(turf.area);
  const sport = cleanText(turf.sport) || "Sports Turf";
  const size = cleanText(turf.size);
  const surface = cleanText(turf.surface);
  const description = cleanText(turf.description);
  const opening = cleanText(turf.openingTime);
  const closing = cleanText(turf.closingTime);

  const hours =
    opening && closing
      ? `${opening} – ${closing}`
      : opening
        ? `Opens ${opening}`
        : closing
          ? `Closes ${closing}`
          : "";

  const rating = numberOrNull(turf.rating);
  const hasRating = rating !== null && rating <= 5;
  const reviews = numberOrNull(turf.reviews);
  const price = numberOrNull(turf.price);

  const rawFacilities = Array.isArray(turf.amenities)
    ? turf.amenities
    : Array.isArray(turf.features)
      ? turf.features
      : [];

  const facilities = [
    ...new Set(rawFacilities.map(cleanText).filter(Boolean)),
  ];

  const bookingUrl = `/turfs/${encodeURIComponent(actualId)}/book`;

  const info = [
    { icon: Users, label: "Turf size", value: size },
    { icon: Layers, label: "Surface", value: surface },
    { icon: Clock3, label: "Opening hours", value: hours },
  ].filter((item) => item.value);

  const entrance = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduceMotion ? 0 : 0.4,
      delay: reduceMotion ? 0 : delay,
      ease: [0.22, 1, 0.36, 1],
    },
  });

  const priceDisplay = price === null
    ? "See booking rates"
    : `৳${price.toLocaleString("en-BD")}`;

  return (
    <main className="min-h-screen bg-[#f7f9f8] pb-28 lg:pb-12">
      <div className={containerClass}>
        {/* Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-3 py-5 sm:py-6">
          <Link
            to="/turfs"
            className="group inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-700"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white">
              <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5 motion-reduce:transform-none" />
            </span>
            All turfs
          </Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <span className="truncate text-sm text-slate-500">Turf details</span>
        </nav>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)] lg:gap-8">
          {/* Main content */}
          <motion.div {...entrance()} className="min-w-0 space-y-6">
            <div className="relative">
              <HeroImage key={image} src={image} name={name} />

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 rounded-b-[24px] bg-gradient-to-t from-black/35 to-transparent" />

              <div className="absolute left-4 top-4 inline-flex max-w-[70%] items-center gap-2 rounded-full border border-white/25 bg-slate-950/55 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md sm:left-5 sm:top-5">
                <Trophy size={14} className="shrink-0 text-emerald-300" />
                <span className="truncate">{sport}</span>
              </div>
            </div>

            <section className={`${cardClass} p-5 sm:p-8`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                    Khelaro venue
                  </p>
                  <h1 className="mt-2 break-words text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                    {name}
                  </h1>
                  {location && (
                    <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-600 sm:text-base">
                      <MapPin size={18} className="mt-1 shrink-0 text-emerald-600" />
                      {location}
                    </p>
                  )}
                </div>

                {hasRating && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-100 bg-amber-50 px-3.5 py-2">
                    <Star size={16} className="fill-amber-400 text-amber-400" />
                    <span className="text-sm font-bold text-slate-900">
                      {rating.toFixed(1)}
                    </span>
                    {reviews !== null && (
                      <span className="text-xs text-slate-600">
                        ({reviews} reviews)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {(description || info.length > 0 || facilities.length > 0) && (
                <div className="my-7 h-px bg-slate-100" />
              )}

              {description && (
                <section>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                    About this turf
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-[15px]">
                    {description}
                  </p>
                </section>
              )}

              {info.length > 0 && (
                <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {info.map((item) => (
                    <InfoItem key={item.label} {...item} />
                  ))}
                </div>
              )}

              {facilities.length > 0 && (
                <section className="mt-8 border-t border-slate-100 pt-7">
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                    Facilities & amenities
                  </h2>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {facilities.map((facility) => (
                      <li
                        key={facility}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 px-4 py-3"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                          <Check size={15} strokeWidth={2.5} />
                        </span>
                        <span className="text-sm font-medium text-slate-700">
                          {facility}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </section>
          </motion.div>

          {/* Desktop booking panel */}
          <motion.aside {...entrance(0.08)} className="hidden min-w-0 lg:block">
            <div className="sticky top-24 overflow-hidden rounded-[26px] border border-emerald-900/10 bg-white shadow-[0_16px_45px_-25px_rgba(6,78,59,0.3)]">
              <div className="relative isolate overflow-hidden bg-[#062c25] p-6 text-white xl:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.35),transparent_65%)]"
                />
                <p className="text-sm font-medium text-emerald-100/80">
                  {price !== null ? "Starting from" : "Booking"}
                </p>
                <div className="mt-2 flex flex-wrap items-baseline gap-2">
                  <span className="text-3xl font-bold tracking-tight xl:text-4xl">
                    {priceDisplay}
                  </span>
                  {price !== null && (
                    <span className="text-sm text-emerald-100/75">/ hour</span>
                  )}
                </div>
              </div>

              <div className="p-6 xl:p-8">
                <h2 className="text-lg font-bold tracking-tight text-slate-950">
                  Book this turf
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Choose a date and check available time slots.
                </p>

                <div className="mt-5 space-y-3">
                  {hours && (
                    <div className="flex items-start gap-3 text-sm text-slate-600">
                      <Clock3 size={18} className="mt-0.5 shrink-0 text-emerald-700" />
                      <span>{hours}</span>
                    </div>
                  )}
                  {location && (
                    <div className="flex items-start gap-3 text-sm text-slate-600">
                      <MapPin size={18} className="mt-0.5 shrink-0 text-emerald-700" />
                      <span>{location}</span>
                    </div>
                  )}
                </div>

                <Link to={bookingUrl} className={`${buttonClass} mt-6 w-full`}>
                  <CalendarDays size={18} />
                  Check availability
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
                </Link>

                <p className="mt-4 text-center text-xs leading-5 text-slate-500">
                  View available slots before confirming your booking.
                </p>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>

      {/* Mobile booking bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_30px_-18px_rgba(15,23,42,0.25)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              {price !== null ? "Starting from" : "Booking"}
            </p>
            <p className="text-lg font-bold tracking-tight text-slate-950">
              {price !== null ? priceDisplay : "View slots"}
              {price !== null && (
                <span className="ml-1 text-xs font-normal text-slate-500">/ hr</span>
              )}
            </p>
          </div>
          <Link to={bookingUrl} className={buttonClass}>
            Check slots <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
}