import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  motion,
  useReducedMotion,
} from "motion/react";
import {
  CalendarDays,
  Clock3,
  CreditCard,
  MapPin,
  ArrowRight,
  House,
  ReceiptText,
  Loader2,
  AlertCircle,
  RefreshCw,
  Copy,
  Check,
  CheckCircle2,
  Hourglass,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const FALLBACK_IMAGE =
  "https://placehold.co/1200x800?text=Khelaro+Turf";

const formatDate = (value) => {
  const date = String(value || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date || "Not available";

  const parsed = new Date(`${date}T00:00:00Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    return "Not available";
  }

  return parsed.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

const formatMethod = (value) => {
  const method = String(value || "").trim().toLowerCase();
  const labels = {
    bkash: "bKash",
    nagad: "Nagad",
    card: "Debit / Credit Card",
    online: "Online payment",
    cash: "Cash",
  };

  return labels[method] || (method
    ? method.charAt(0).toUpperCase() + method.slice(1)
    : "Not available");
};

const getBooking = (data) => {
  const booking = data?.booking ?? data?.data ?? data?.result ?? data;
  if (!booking || Array.isArray(booking) || typeof booking !== "object") {
    throw new Error("Invalid booking response.");
  }
  return booking;
};

const getAmount = (booking) => {
  const value =
    booking?.totalAmount ?? booking?.total ?? booking?.amount ?? booking?.price;

  if (value == null || value === "") return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
};

const getReference = (id) =>
  `KHL-${String(id).replace(/[^a-zA-Z0-9]/g, "").slice(-8).toUpperCase()}`;

const BookingSuccess = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const bookingId = params.get("bookingId") || params.get("booking") || "";
  const reduceMotion = useReducedMotion();

  const [booking, setBooking] = useState(null);
  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [copyState, setCopyState] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");
      setBooking(null);
      setTurf(null);
      setCopyState("");

      try {
        if (!bookingId) {
          throw new Error("Booking ID is missing. Open your booking from the dashboard.");
        }

        const response = await fetch(
          `${API_URL}/bookings/${encodeURIComponent(bookingId)}`,
          { signal: controller.signal }
        );
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message || "Unable to load your booking.");
        }

        const result = getBooking(data);
        const resultId = result._id || result.id || result.bookingId;
        if (!resultId || String(resultId) !== bookingId) {
          throw new Error("Booking information could not be verified.");
        }

        // Turf details are optional: a missing image must not hide a valid booking.
        let turfData = null;
        const turfId = result.turfId || id;
        if (turfId) {
          try {
            const turfResponse = await fetch(
              `${API_URL}/turfs/${encodeURIComponent(turfId)}`,
              { signal: controller.signal }
            );
            if (turfResponse.ok) {
              const body = await turfResponse.json();
              turfData = body?.turf ?? body?.data ?? body?.result ?? body;
            }
          } catch (err) {
            if (err.name === "AbortError") throw err;
          }
        }

        if (!controller.signal.aborted) {
          setBooking(result);
          setTurf(turfData);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Unable to load booking details.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [id, bookingId, retry]);

  useEffect(() => {
    if (!copyState) return;
    const timer = window.setTimeout(() => setCopyState(""), 2200);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const enter = (delay = 0) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduceMotion ? 0.01 : 0.4, delay, ease: "easeOut" },
  });

  const dashboardLink = (
    <Link
      to="/dashboard/bookings"
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
    >
      View my bookings <ArrowRight size={17} />
    </Link>
  );

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div role="status" className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-emerald-600 motion-reduce:animate-none" />
          <h1 className="mt-4 text-xl font-semibold text-slate-900">
            Loading booking
          </h1>
          <p className="mt-2 text-sm text-slate-500">Fetching your reservation details.</p>
        </div>
      </main>
    );
  }

  if (error || !booking) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-10">
        <motion.div {...enter()} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Booking unavailable
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{error}</p>
          <div className="mt-6 flex flex-col gap-3">
            {bookingId && (
              <button
                type="button"
                onClick={() => setRetry((n) => n + 1)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold hover:bg-slate-50"
              >
                <RefreshCw size={16} /> Try again
              </button>
            )}
            {dashboardLink}
          </div>
        </motion.div>
      </main>
    );
  }

  const status = String(booking.status || "").toLowerCase();
  const confirmed = status === "confirmed";
  const pending = status === "pending";
  const paid = String(booking.paymentStatus || "").toLowerCase() === "paid";
  const cancelled = ["cancelled", "canceled", "failed", "rejected"].includes(status);

  const title = confirmed
    ? "Booking confirmed"
    : pending
      ? "Booking pending"
      : cancelled
        ? "Booking not confirmed"
        : "Booking status";

  const description = confirmed
    ? "Your turf reservation is confirmed. Keep the details below for your visit."
    : pending
      ? "Your booking request has been saved. Confirmation is still pending."
      : "Check your booking details and current status below.";

  const StatusIcon = confirmed ? CheckCircle2 : pending ? Hourglass : AlertCircle;
  const statusStyle = confirmed
    ? "bg-emerald-50 text-emerald-700"
    : pending
      ? "bg-amber-50 text-amber-700"
      : "bg-slate-100 text-slate-700";

  const turfName = booking.turfName || turf?.name || "Turf";
  const location = booking.turfLocation || turf?.location || turf?.area || "Location unavailable";
  const image = booking.turfImage || turf?.image || FALLBACK_IMAGE;
  const date = booking.date || booking.bookingDate;
  const slot = booking.slot || booking.timeSlot ||
    (booking.startTime && booking.endTime
      ? `${booking.startTime} – ${booking.endTime}`
      : "Not available");

  const amount = getAmount(booking);
  const reference = getReference(bookingId);

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  const details = [
    { icon: CalendarDays, label: "Booking date", value: formatDate(date) },
    { icon: Clock3, label: "Time slot", value: slot },
    { icon: CreditCard, label: "Payment method", value: formatMethod(booking.paymentMethod) },
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <motion.section
          {...enter()}
          className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white px-5 py-9 text-center shadow-sm sm:px-10 sm:py-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-emerald-50 to-transparent"
          />
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
            {confirmed && !reduceMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ scale: 1.45, opacity: 0 }}
                transition={{ duration: 0.9, delay: 0.15 }}
                className="absolute inset-0 rounded-full bg-emerald-200"
              />
            )}
            <motion.div
              initial={{ scale: reduceMotion ? 1 : 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`relative flex h-20 w-20 items-center justify-center rounded-full ring-8 ring-white ${statusStyle}`}
            >
              <StatusIcon size={42} strokeWidth={1.8} />
            </motion.div>
          </div>
          <div className="relative">
            <span className={`mt-6 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}>
              {confirmed ? "Confirmed" : pending ? "Awaiting confirmation" : "Booking status"}
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
              {description}
            </p>
          </div>
        </motion.section>

        <motion.section
          {...enter(0.06)}
          className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <img
                src={image}
                alt={turfName}
                onError={(event) => {
                  if (event.currentTarget.src !== FALLBACK_IMAGE) {
                    event.currentTarget.src = FALLBACK_IMAGE;
                  }
                }}
                className="aspect-[16/9] w-full rounded-2xl bg-slate-100 object-cover sm:aspect-[4/3] sm:w-44"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  {turf?.sport || "Sports turf"}
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">{turfName}</h2>
                <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-slate-600">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  {location}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <ReceiptText size={21} className="text-emerald-600" />
              <h3 className="text-lg font-semibold tracking-tight">Booking details</h3>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {details.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                    <Icon size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">{label}</p>
                    <p className="mt-1 break-words text-sm font-semibold leading-5">{value}</p>
                  </div>
                </div>
              ))}
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                <p className="text-xs font-medium text-emerald-800">
                  {paid ? "Total paid" : "Booking amount"}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-800">
                  {amount === null ? "Not available" : `৳${amount.toLocaleString("en-BD")}`}
                </p>
                <p className="mt-1 text-xs text-emerald-700">
                  {paid ? "Payment verified" : `Payment: ${booking.paymentStatus || "unverified"}`}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-dashed border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <p className="text-xs font-medium text-slate-500">Booking reference</p>
              <p className="mt-1 break-all font-mono text-sm font-semibold">{reference}</p>
            </div>
            <button
              type="button"
              onClick={copyReference}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-700"
            >
              {copyState === "copied" ? <Check size={16} /> : <Copy size={16} />}
              {copyState === "copied" ? "Copied" : "Copy reference"}
            </button>
            <span role="status" className="sr-only">
              {copyState === "copied" ? "Reference copied." : ""}
            </span>
            {copyState === "failed" && (
              <p role="alert" className="text-xs text-red-700">
                Could not copy. Select the reference above to copy it manually.
              </p>
            )}
          </div>
        </motion.section>

        <motion.div {...enter(0.12)} className="mt-6 grid gap-3 sm:grid-cols-2">
          {dashboardLink}
          <Link
            to="/"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-700"
          >
            <House size={17} /> Back to home
          </Link>
        </motion.div>
      </div>
    </main>
  );
};

export default BookingSuccess;