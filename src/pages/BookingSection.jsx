import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import ScrollReveal from "../components/ScrollReveal";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarClock,
  Check,
  Clock3,
  MapPin,
  Star,
  Layers3,
  Ruler,
  Wallet,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

// Demo availability only. Switch off after backend integration.
const DEMO_MODE = true;

const TIME_ZONE = "Asia/Dhaka";
const OPENING_HOUR = 8;
const CLOSING_HOUR = 23;

const FALLBACK_IMAGE =
  "https://placehold.co/1200x800?text=No+Turf+Image";

const TIME_SLOTS = Array.from(
  { length: CLOSING_HOUR - OPENING_HOUR },
  (_, index) => {
    const start = (OPENING_HOUR + index) * 60;

    return {
      start,
      end: start + 60,
    };
  }
);

const clockFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const getDhakaClock = () => {
  const parts = Object.fromEntries(
    clockFormatter
      .formatToParts(new Date())
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, value])
  );

  return {
    today: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
};

const addDays = (date, days) => {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
};

const formatDate = (date) => {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00Z`));
};

const formatTime = (minutes) => {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;

  return `${String(hour % 12 || 12).padStart(2, "0")}:${String(
    minute
  ).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
};

const getTurfId = (turf) =>
  String(turf?._id || turf?.id || "").trim();

const fetchJson = async (url, signal) => {
  const response = await fetch(url, { signal });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status}).`);
  }

  if (!data) throw new Error("Invalid server response.");

  return data;
};

const BookingSection = () => {
  const { turfId, id, slug } = useParams();
  const identifier = String(turfId || id || slug || "").trim();
  const reduceMotion = useReducedMotion();

  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [turfError, setTurfError] = useState("");
  const [retry, setRetry] = useState(0);

  const [clock, setClock] = useState(getDhakaClock);
  const [selectedDate, setSelectedDate] = useState(
    () => getDhakaClock().today
  );
  const [selectedSlot, setSelectedSlot] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(getDhakaClock());
    }, 15_000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadTurf = async () => {
      setLoading(true);
      setTurfError("");
      setTurf(null);
      setSelectedSlot(null);

      try {
        if (!identifier) throw new Error("Invalid turf identifier.");

        const data = await fetchJson(
          `${API_URL}/turfs/${encodeURIComponent(identifier)}`,
          controller.signal
        );

        const item = data.turf || data.data?.turf || data.data || data;

        if (!getTurfId(item)) {
          throw new Error("Turf ID is missing.");
        }

        if (!controller.signal.aborted) setTurf(item);
      } catch (error) {
        if (!controller.signal.aborted) {
          setTurfError(error.message || "Failed to load turf.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadTurf();
    return () => controller.abort();
  }, [identifier, retry]);

  const mongoTurfId = getTurfId(turf);

  const isPast = (slot) =>
    selectedDate < clock.today ||
    (selectedDate === clock.today && slot.start <= clock.minutes);

  // Demo mode: no availability request or openingTime dependency.
  const slots = DEMO_MODE
    ? TIME_SLOTS.map((slot) => ({
        ...slot,
        status: isPast(slot) ? "past" : "available",
      }))
    : [];

  const activeSlot = slots.find(
    (slot) => slot.start === selectedSlot && slot.status === "available"
  );

  const availableCount = slots.filter(
    (slot) => slot.status === "available"
  ).length;

  const validDate = Boolean(selectedDate && selectedDate >= clock.today);

  const bookingReady = Boolean(
    validDate && activeSlot && mongoTurfId
  );

  const bookingUrl = bookingReady
    ? `/booking/${encodeURIComponent(mongoTurfId)}?${new URLSearchParams({
        date: selectedDate,
        slot: formatTime(activeSlot.start),
      })}`
    : "";

  const changeDate = (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const price =
    turf?.price != null &&
    turf.price !== "" &&
    Number.isFinite(Number(turf.price)) &&
    Number(turf.price) >= 0
      ? Number(turf.price)
      : null;

  const priceLabel =
    price === null ? "Not listed" : `৳${price.toLocaleString("en-BD")}`;

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div
          role="status"
          aria-label="Loading booking page"
          className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[minmax(0,1fr)_440px]"
        >
          <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
          <div className="h-[540px] animate-pulse rounded-3xl bg-white" />
        </div>
      </main>
    );
  }

  if (turfError || !turf) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto text-rose-500" size={32} />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Unable to load turf
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {turfError || "This turf could not be found."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white"
            >
              <RefreshCw size={16} /> Try again
            </button>
            <Link
              to="/turfs"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700"
            >
              <ArrowLeft size={16} /> All turfs
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const turfName = turf.name || "Sports Turf";
  const turfImage =
    typeof turf.image === "string" && turf.image.trim()
      ? turf.image
      : FALLBACK_IMAGE;

  const rating =
    turf.rating != null &&
    turf.rating !== "" &&
    Number.isFinite(Number(turf.rating))
      ? Number(turf.rating).toFixed(1)
      : null;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
        <Link
          to={`/turfs/${encodeURIComponent(turf.slug || mongoTurfId)}`}
          className="group inline-flex items-center gap-2 rounded-lg py-2 text-sm font-medium text-slate-500 transition-colors hover:text-emerald-700"
        >
          <ArrowLeft
            size={17}
            className="transition-transform motion-safe:group-hover:-translate-x-1"
          />
          Back to turf details
        </Link>

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_440px] xl:gap-8">
          {/* Turf overview */}
          <ScrollReveal
            as="section"
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="group relative h-64 overflow-hidden sm:h-80 xl:h-[390px]">
              <img
                src={turfImage}
                alt={turfName}
                className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]"
                onError={(event) => {
                  if (event.currentTarget.src !== FALLBACK_IMAGE) {
                    event.currentTarget.src = FALLBACK_IMAGE;
                  }
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />

              <span className="absolute left-5 top-5 rounded-full border border-white/25 bg-black/30 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                {turf.sport || "Sports Turf"}
              </span>

              {rating !== null && (
                <div className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-bold">
                  <Star size={15} className="fill-amber-400 text-amber-400" />
                  {rating}
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
                <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
                  {turfName}
                </h1>
                <div className="mt-2 flex items-start gap-2 text-sm text-white/85">
                  <MapPin size={17} className="mt-0.5 shrink-0" />
                  <span>{turf.location || turf.area || "Location not listed"}</span>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                Turf overview
              </p>
              <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                Booking information
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Choose your preferred date and time to continue with a
                one-hour turf booking.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <InfoCard icon={Ruler} label="Turf size" value={turf.size || "Not listed"} />
                <InfoCard icon={Layers3} label="Surface" value={turf.surface || "Not listed"} />
                <InfoCard icon={Wallet} label="Per hour" value={priceLabel} />
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                <ShieldCheck size={21} className="mt-0.5 shrink-0 text-emerald-700" />
                <div>
                  <h3 className="text-sm font-semibold">Booking information</h3>
                  <p className="mt-1 text-sm leading-5 text-slate-600">
                    Select a date and a time slot to review your booking.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Booking panel */}
          <ScrollReveal
            as="aside"
            className="min-w-0 lg:sticky lg:top-24"
          >
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_12px_40px_-20px_rgba(15,23,42,0.25)]">
              <div className="border-b border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white px-5 py-6 sm:px-6">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                    <CalendarDays size={23} strokeWidth={1.8} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-950">
                      Reserve a slot
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Select your date and time
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-5 sm:p-6">
                {/* Date selection */}
                <div>
                  <label htmlFor="booking-date" className="mb-2.5 block text-sm font-semibold">
                    Booking date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={clock.today}
                    value={selectedDate}
                    onChange={(event) => changeDate(event.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base font-medium text-slate-800 outline-none transition-colors focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                  <div className="mt-3 flex gap-2">
                    {[
                      { label: "Today", value: clock.today },
                      { label: "Tomorrow", value: addDays(clock.today, 1) },
                    ].map(({ label, value }) => (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={selectedDate === value}
                        onClick={() => {
                          if (selectedDate !== value) changeDate(value);
                        }}
                        className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                          selectedDate === value
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time selection */}
                <div className="border-t border-slate-100 pt-5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold tracking-tight">
                      Select time slot
                    </h3>
                    {validDate && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {availableCount} available
                      </span>
                    )}
                  </div>
                  <p className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock3 size={14} /> 60 minutes per slot · Dhaka time
                  </p>

                  {!validDate ? (
                    <StateMessage text="Select today or a future date." />
                  ) : !DEMO_MODE ? (
                    <StateMessage text="Real availability API integration is required." />
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {slots.map((slot) => {
                          const selected = activeSlot?.start === slot.start;
                          const disabled = slot.status !== "available";

                          return (
                            <button
                              key={slot.start}
                              type="button"
                              disabled={disabled}
                              aria-pressed={selected}
                              aria-label={`${formatTime(slot.start)}${disabled ? ", past" : ""}`}
                              onClick={() => setSelectedSlot(slot.start)}
                              className={`relative isolate flex min-h-12 items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold tabular-nums transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:text-sm ${
                                selected
                                  ? "border-emerald-600 bg-emerald-600 text-white"
                                  : disabled
                                    ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                              }`}
                            >
                              {selected && <Check size={14} />}
                              {formatTime(slot.start)}
                            </button>
                          );
                        })}
                      </div>

                      {availableCount === 0 && (
                        <p className="mt-3 text-sm text-slate-500">
                          No remaining slots today. Select tomorrow or another date.
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                        <Legend dot="bg-white ring-1 ring-slate-300" label="Available" />
                        <Legend dot="bg-emerald-600" label="Selected" />
                        <Legend dot="bg-slate-200" label="Past" />
                      </div>
                    </>
                  )}
                </div>

                {/* Booking summary */}
                <AnimatePresence initial={false}>
                  {bookingReady && (
                    <motion.div
                      key="summary"
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, y: -20 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: 20 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.2,
                      }}
                      className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4"
                    >
                      <h3 className="mb-3 text-sm font-bold">Booking summary</h3>
                      <div className="space-y-2.5">
                        <SummaryRow icon={CalendarDays} label="Date" value={formatDate(selectedDate)} />
                        <SummaryRow
                          icon={Clock3}
                          label="Time"
                          value={`${formatTime(activeSlot.start)} – ${formatTime(activeSlot.end)}`}
                        />
                        <SummaryRow icon={CalendarClock} label="Duration" value="1 hour" />
                      </div>
                      <div className="mt-4 flex items-end justify-between gap-3 border-t border-emerald-100 pt-4">
                        <span className="text-sm font-medium text-slate-600">Total price</span>
                        <span className="text-2xl font-bold tracking-tight text-emerald-800">
                          {priceLabel}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {bookingReady ? (
                  <Link
                    to={bookingUrl}
                    className="group inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
                  >
                    Continue to booking
                    <ArrowRight size={18} className="transition-transform motion-safe:group-hover:translate-x-1" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-13 w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-slate-100 px-5 py-3.5 text-sm font-semibold text-slate-400"
                  >
                    Select an available slot <ArrowRight size={17} />
                  </button>
                )}

                <p className="text-center text-xs leading-5 text-slate-500">
                  Demo slots · Real availability will be checked after backend integration.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </main>
  );
};

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
    <Icon size={19} className="text-emerald-700" />
    <p className="mt-3 text-xs font-medium text-slate-500">{label}</p>
    <p className="mt-1 break-words text-sm font-bold text-slate-900">{value}</p>
  </div>
);

const StateMessage = ({ text }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-500">
    {text}
  </div>
);

const Legend = ({ dot, label }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
    {label}
  </span>
);

const SummaryRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start justify-between gap-3 text-sm">
    <span className="inline-flex shrink-0 items-center gap-2 text-slate-500">
      <Icon size={15} /> {label}
    </span>
    <span className="text-right font-semibold text-slate-800">{value}</span>
  </div>
);

export default BookingSection;