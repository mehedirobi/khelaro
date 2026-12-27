import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  motion,
  useReducedMotion,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  ImageOff,
  Ticket,
  Pencil,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const SERVICE_FEE = 50;
const TIME_ZONE = "Asia/Dhaka";

const currency = (value) =>
  `৳${value.toLocaleString("en-BD")}`;

const getToday = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const part = (type) =>
    parts.find((item) => item.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
};

const parseDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return parsed;
};

const formatDate = (value) => {
  const parsed = parseDate(value);

  return parsed
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: "UTC",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(parsed)
    : "Invalid date";
};

const parseTime = (value) => {
  const match = String(value || "")
    .trim()
    .toUpperCase()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/);

  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3];

  if (minute > 59) return null;

  if (period) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (period === "PM" ? 12 : 0);
  } else if (hour > 23) {
    return null;
  }

  return hour * 60 + minute;
};

const formatTime = (minutes) => {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;

  return `${String(hour % 12 || 12).padStart(2, "0")}:${String(
    minute
  ).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
};

const getDhakaMinutes = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  return (
    Number(parts.find((part) => part.type === "hour")?.value) * 60 +
    Number(parts.find((part) => part.type === "minute")?.value)
  );
};

const getTurfId = (turf) =>
  String(turf?._id || turf?.id || "").trim();

const getPrice = (value) => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const price = Number(value);

  return Number.isFinite(price) && price >= 0 ? price : null;
};

const BookingConfirmation = () => {
  const { id, turfId, slug } = useParams();
  const [searchParams] = useSearchParams();
  const reduceMotion = useReducedMotion();

  const identifier = String(turfId || id || slug || "").trim();
  const date = searchParams.get("date") || "";
  const slot = searchParams.get("slot") || "";

  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const [clock, setClock] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(
      () => setClock(Date.now()),
      30_000
    );

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadTurf = async () => {
      setLoading(true);
      setError("");
      setTurf(null);
      setImageFailed(false);

      try {
        if (!identifier) {
          throw new Error("Invalid turf identifier.");
        }

        const response = await fetch(
          `${API_URL}/turfs/${encodeURIComponent(identifier)}`,
          { signal: controller.signal }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || data.error || "Unable to load turf."
          );
        }

        const item = data.turf || data.data || data;

        if (!getTurfId(item)) {
          throw new Error("Turf data or ID is missing.");
        }

        if (!controller.signal.aborted) setTurf(item);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Unable to load turf.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadTurf();
    return () => controller.abort();
  }, [identifier, retryKey]);

  const enter = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduceMotion ? 0 : 0.35,
      delay: reduceMotion ? 0 : delay,
      ease: [0.22, 1, 0.36, 1],
    },
  });

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div
          role="status"
          aria-label="Loading booking details"
          className="mx-auto max-w-6xl"
        >
          <div className="h-5 w-32 rounded bg-slate-200 motion-safe:animate-pulse" />
          <div className="mt-7 h-10 w-64 max-w-full rounded-xl bg-slate-200 motion-safe:animate-pulse" />

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="h-96 rounded-3xl bg-white motion-safe:animate-pulse" />
            <div className="h-80 rounded-3xl bg-white motion-safe:animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !turf) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertCircle size={26} />
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
            Unable to load booking
          </h1>

          <p role="alert" className="mt-2 text-sm leading-6 text-slate-600">
            {error || "This turf could not be found."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRetryKey((key) => key + 1)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>

            <Link
              to="/turfs"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={16} />
              All turfs
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const mongoTurfId = getTurfId(turf);
  const turfRouteId = turf.slug || mongoTurfId;
  const turfName = turf.name || "Sports Turf";
  const turfLocation = turf.location || turf.area || "Location not listed";
  const turfSport = turf.sport || "Sports Turf";
  const turfImage =
    typeof turf.image === "string" ? turf.image.trim() : "";

  const turfPrice = getPrice(turf.price);
  const totalPrice =
    turfPrice === null ? null : turfPrice + SERVICE_FEE;

  const start = parseTime(slot);
  const dateValid = Boolean(parseDate(date)) && date >= getToday();
  const timeValid =
    start !== null &&
    (date !== getToday() || start > getDhakaMinutes());

  const bookingValid = dateValid && timeValid;
  const bookingUrl = `/turfs/${encodeURIComponent(turfRouteId)}/book`;
  const detailsUrl = `/turfs/${encodeURIComponent(turfRouteId)}`;

  if (!bookingValid || totalPrice === null) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-10">
        <motion.div
          {...enter()}
          className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <CalendarDays size={26} />
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
            {totalPrice === null
              ? "Price unavailable"
              : "Select a valid slot"}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            {totalPrice === null
              ? "This turf does not have a valid price yet. Please check the turf details."
              : "Your booking date or time is missing, invalid, or already past. Please select a new slot."}
          </p>

          <Link
            to={totalPrice === null ? detailsUrl : bookingUrl}
            className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {totalPrice === null ? "View turf details" : "Select date and time"}
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </main>
    );
  }

  const end = start + 60;
  const timeLabel = `${formatTime(start)} – ${formatTime(end)}`;

  // Preserve the existing payment page query contract.
  // The server must calculate and validate the actual amount.
  const paymentParams = new URLSearchParams({
    date,
    slot,
    amount: String(totalPrice),
    turfId: mongoTurfId,
    turfName,
    turfImage,
    turfLocation,
    turfSport,
    turfPrice: String(turfPrice),
    serviceFee: String(SERVICE_FEE),
  });

  const paymentUrl = `/payment/${encodeURIComponent(
    mongoTurfId
  )}?${paymentParams.toString()}`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-16">
        {/* Page heading */}
        <motion.header {...enter()}>
          <Link
            to={bookingUrl}
            className="group inline-flex items-center gap-2 rounded-lg py-1 text-sm font-medium text-slate-500 transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <ArrowLeft
              size={17}
              className="transition-transform duration-200 motion-safe:group-hover:-translate-x-1"
            />
            Back to booking
          </Link>

          <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Booking review
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Confirm your booking
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Review your selected turf, date and time before continuing
            to payment.
          </p>
        </motion.header>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-8">
          {/* Left: turf and reservation */}
          <div className="min-w-0 space-y-5">
            <motion.section
              {...enter(0.05)}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="group relative aspect-[16/9] overflow-hidden bg-slate-100 sm:aspect-[2.1/1]">
                {turfImage && !imageFailed ? (
                  <img
                    src={turfImage}
                    alt={turfName}
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.025]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <ImageOff size={36} strokeWidth={1.4} />
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />

                <span className="absolute left-4 top-4 inline-flex items-center rounded-full border border-white/60 bg-white/95 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm backdrop-blur-sm sm:left-5 sm:top-5">
                  {turfSport}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="break-words text-2xl font-bold tracking-tight text-slate-950">
                      {turfName}
                    </h2>

                    <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-slate-600">
                      <MapPin
                        size={17}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />
                      {turfLocation}
                    </p>
                  </div>

                  <Link
                    to={detailsUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    View turf
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </motion.section>

            <motion.section
              {...enter(0.1)}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-950">
                    Booking details
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your selected reservation
                  </p>
                </div>

                <Link
                  to={bookingUrl}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Pencil size={15} />
                  Edit
                </Link>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <DetailCard
                  icon={CalendarDays}
                  label="Booking date"
                  value={formatDate(date)}
                />

                <DetailCard
                  icon={Clock3}
                  label="Selected time"
                  value={timeLabel}
                />
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                <Clock3 size={15} />
                Duration: 1 hour · Bangladesh time
              </div>
            </motion.section>

            <motion.div
              {...enter(0.15)}
              className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 sm:p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-950">
                  Booking confirmation
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Your reservation is not confirmed yet. Complete the
                  payment process to finalize your booking.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right: payment summary */}
          <motion.aside
            {...enter(0.12)}
            className="min-w-0 lg:sticky lg:top-24"
          >
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_12px_36px_-24px_rgba(15,23,42,0.3)]">
              <div className="border-b border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                    <Ticket size={21} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-950">
                      Price summary
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Review your total
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="space-y-4">
                  <PriceRow
                    label="Turf booking"
                    value={currency(turfPrice)}
                  />
                  <PriceRow
                    label="Service fee"
                    value={currency(SERVICE_FEE)}
                  />
                </div>

                <div className="mt-5 border-t border-dashed border-slate-200 pt-5">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Total amount
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Including service fee
                      </p>
                    </div>

                    <span className="text-3xl font-bold tracking-tight text-emerald-700">
                      {currency(totalPrice)}
                    </span>
                  </div>
                </div>

                <Link
                  to={paymentUrl}
                  className="group mt-6 flex min-h-13 w-full items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 px-4 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/15 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
                >
                  <CreditCard size={18} />
                  Proceed to payment
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 motion-safe:group-hover:translate-x-1"
                  />
                </Link>

                <p className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-5 text-slate-500">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                  Final availability and price must be verified at checkout.
                </p>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </main>
  );
};

const DetailCard = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100/70 text-emerald-700">
      <Icon size={19} />
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold leading-5 text-slate-900">
        {value}
      </p>
    </div>
  </div>
);

const PriceRow = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4 text-sm">
    <span className="text-slate-600">{label}</span>
    <span className="font-semibold tabular-nums text-slate-900">
      {value}
    </span>
  </div>
);

export default BookingConfirmation;