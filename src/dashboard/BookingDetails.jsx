
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  CreditCard,
  MapPin,
  User,
  ReceiptText,
  Loader2,
  AlertCircle,
  CheckCircle2,
  CircleDollarSign,
  Mail,
  ShieldCheck,
  CalendarCheck,
  Hash,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  motion,
  useReducedMotion,
} from "framer-motion";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const FALLBACK_IMAGE =
  "https://placehold.co/1200x800?text=No+Turf+Image";

const revealVariants = {
  hidden: {
    opacity: 0,
    y: -20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const Reveal = ({
  children,
  className = "",
  delay = 0,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? false : "hidden"}
      whileInView={reducedMotion ? undefined : "visible"}
      viewport={{
        once: true,
        amount: 0.1,
      }}
      variants={revealVariants}
      transition={{
        duration: reducedMotion ? 0 : 0.55,
        delay: reducedMotion ? 0 : delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const normalizeStatus = (status) =>
  String(status || "pending")
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ");

const getStatusClass = (status) => {
  const normalized = normalizeStatus(status);

  if (
    ["confirmed", "completed", "paid", "active"].includes(
      normalized
    )
  ) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-600/10";
  }

  if (
    ["cancelled", "failed", "rejected", "refunded"].includes(
      normalized
    )
  ) {
    return "bg-red-50 text-red-700 ring-red-600/10";
  }

  return "bg-amber-50 text-amber-700 ring-amber-600/10";
};

const formatStatus = (status) =>
  String(status || "pending")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatCurrency = (value) => {
  const amount = Number(value);

  return `৳${(Number.isFinite(amount) ? amount : 0).toLocaleString(
    "en-BD"
  )}`;
};

const formatDate = (value, options = {}) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-BD", options);
};

const formatDateTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getSafeAmount = (value, fallback = 0) => {
  const amount = Number(value ?? fallback);

  return Number.isFinite(amount) && amount >= 0
    ? amount
    : 0;
};

const InfoCard = ({
  icon: Icon,
  label,
  value,
  className = "",
}) => (
  <div
    className={`group flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 transition-all duration-300 hover:border-emerald-100 hover:bg-emerald-50/40 ${className}`}
  >
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm transition-transform duration-300 group-hover:scale-105">
      <Icon size={18} strokeWidth={1.8} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not available"}
      </p>
    </div>
  </div>
);

const StatusBadge = ({ status, prefix }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusClass(
      status
    )}`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />

    {prefix ? `${prefix}: ` : ""}
    {formatStatus(status)}
  </span>
);

const LoadingState = () => (
  <main
    className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4"
    role="status"
    aria-live="polite"
    aria-busy="true"
  >
    <div className="text-center">
      <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
        <Loader2
          size={30}
          className="animate-spin text-emerald-600"
        />
      </div>

      <h1 className="mt-5 text-lg font-bold text-slate-900">
        Loading booking details
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        Please wait while we retrieve your booking information.
      </p>
    </div>
  </main>
);

const ErrorState = ({ error }) => (
  <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-9">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
        <AlertCircle size={27} />
      </div>

      <h1 className="mt-5 text-xl font-bold text-slate-900">
        Booking not found
      </h1>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {error || "We could not find the requested booking."}
      </p>

      <Link
        to="/dashboard/bookings"
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/20"
      >
        <ArrowLeft size={17} />
        Back to My Bookings
      </Link>
    </div>
  </main>
);

const BookingDetails = () => {
  const { id } = useParams();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchBooking = async () => {
      const bookingId = String(id || "").trim();

      if (!bookingId) {
        setBooking(null);
        setError("Invalid booking ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setBooking(null);

        const response = await fetch(
          `${API_URL}/bookings/${encodeURIComponent(bookingId)}`,
          {
            method: "GET",
            signal: controller.signal,
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data?.message || "Failed to load booking details."
          );
        }

        const bookingData =
          data?.booking || data?.data || data;

        if (
          !bookingData ||
          typeof bookingData !== "object" ||
          Array.isArray(bookingData)
        ) {
          throw new Error("Invalid booking data received.");
        }

        setBooking(bookingData);
      } catch (error) {
        if (error?.name === "AbortError") return;

        console.error("Booking details error:", error);

        setBooking(null);
        setError(
          error?.message || "Failed to load booking details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBooking();

    return () => controller.abort();
  }, [id]);

  const bookingDetails = useMemo(() => {
    if (!booking) return null;

    const turfName = String(
      booking.turfName ||
        booking.turf?.name ||
        "Sports Turf"
    ).trim();

    const turfImage =
      typeof booking.turfImage === "string" &&
      booking.turfImage.trim()
        ? booking.turfImage.trim()
        : typeof booking.image === "string" &&
            booking.image.trim()
          ? booking.image.trim()
          : FALLBACK_IMAGE;

    const turfLocation = String(
      booking.location ||
        booking.turfLocation ||
        booking.turf?.location ||
        "Dhaka, Bangladesh"
    ).trim();

    const turfSport = String(
      booking.sport ||
        booking.turf?.sport ||
        "Sports Turf"
    ).trim();

    const userName = String(
      booking.userName || "Customer"
    ).trim();

    const userEmail = String(
      booking.userEmail || "Not available"
    ).trim();

    const bookingDate = booking.date || "";
    const startTime = booking.startTime || "";
    const endTime = booking.endTime || "";

    const timeSlot =
      booking.slot ||
      (startTime && endTime
        ? `${startTime} - ${endTime}`
        : "Not available");

    const bookingPrice = getSafeAmount(
      booking.price ?? booking.turfPrice ?? booking.amount
    );

    const serviceFee = getSafeAmount(
      booking.serviceFee
    );

    const calculatedTotal = bookingPrice + serviceFee;

    const totalPrice = getSafeAmount(
      booking.totalPrice ?? booking.total,
      calculatedTotal
    );

    const paymentStatus = normalizeStatus(
      booking.paymentStatus || "unpaid"
    );

    const bookingStatus = normalizeStatus(
      booking.status || "pending"
    );

    const paymentMethod = String(
      booking.paymentMethod || "Not selected"
    ).trim();

    const bookingId =
      booking._id ||
      booking.id ||
      booking.bookingId ||
      id;

    const bookingReference = `KHL-${String(bookingId)
      .slice(-8)
      .toUpperCase()}`;

    return {
      turfName,
      turfImage,
      turfLocation,
      turfSport,
      userName,
      userEmail,
      timeSlot,
      bookingPrice,
      serviceFee,
      totalPrice,
      paymentStatus,
      bookingStatus,
      paymentMethod,
      bookingReference,
      formattedDate: bookingDate
        ? formatDate(`${bookingDate}T00:00:00`, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : "Not available",
      createdAt: formatDateTime(booking.createdAt),
    };
  }, [booking, id]);

  if (loading) {
    return <LoadingState />;
  }

  if (error || !booking || !bookingDetails) {
    return <ErrorState error={error} />;
  }

  const {
    turfName,
    turfImage,
    turfLocation,
    turfSport,
    userName,
    userEmail,
    timeSlot,
    bookingPrice,
    serviceFee,
    totalPrice,
    paymentStatus,
    bookingStatus,
    paymentMethod,
    bookingReference,
    formattedDate,
    createdAt,
  } = bookingDetails;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6 pb-8">
        {/* Page Header */}
        <Reveal>
          <header>
            <Link
              to="/dashboard/bookings"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-emerald-600"
            >
              <ArrowLeft size={17} />
              Back to My Bookings
            </Link>

            <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                  <ReceiptText size={15} />
                  BOOKING OVERVIEW
                </div>

                <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {turfName}
                </h1>

                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                  <MapPin
                    size={15}
                    className="shrink-0 text-emerald-600"
                  />
                  <span className="break-words">
                    {turfLocation}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <StatusBadge status={bookingStatus} />
                <StatusBadge
                  status={paymentStatus}
                  prefix="Payment"
                />
              </div>
            </div>
          </header>
        </Reveal>

        {/* Turf Summary */}
        <Reveal delay={0.05}>
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="grid md:grid-cols-[300px_minmax(0,1fr)]">
              <div className="relative h-56 overflow-hidden bg-slate-100 md:h-full md:min-h-[270px]">
                <img
                  src={imageError ? FALLBACK_IMAGE : turfImage}
                  alt={turfName}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  loading="lazy"
                  decoding="async"
                  onError={() => setImageError(true)}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent md:hidden" />

                <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md md:hidden">
                  {turfSport}
                </span>
              </div>

              <div className="flex flex-col justify-center p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="hidden w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 md:inline-flex">
                    {turfSport}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-500">
                    <Hash size={13} />
                    {bookingReference}
                  </span>
                </div>

                <h2 className="mt-5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {turfName}
                </h2>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                  <MapPin
                    size={16}
                    className="shrink-0 text-emerald-600"
                  />
                  {turfLocation}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <InfoCard
                    icon={CalendarDays}
                    label="Booking Date"
                    value={formattedDate}
                  />

                  <InfoCard
                    icon={Clock3}
                    label="Time Slot"
                    value={timeSlot}
                  />
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Main Details */}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            {/* Customer Information */}
            <Reveal delay={0.05}>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <User size={19} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Customer Information
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Booking account details
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <InfoCard
                    icon={User}
                    label="Customer Name"
                    value={userName}
                  />

                  <InfoCard
                    icon={Mail}
                    label="Email Address"
                    value={userEmail}
                  />
                </div>
              </section>
            </Reveal>

            {/* Booking Information */}
            <Reveal delay={0.08}>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <ReceiptText size={19} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Booking Information
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Complete booking record
                    </p>
                  </div>
                </div>

                <div className="mt-5 divide-y divide-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="text-sm text-slate-500">
                      Booking reference
                    </span>

                    <span className="font-mono text-sm font-semibold text-slate-800">
                      {bookingReference}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="text-sm text-slate-500">
                      Booking status
                    </span>

                    <StatusBadge status={bookingStatus} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="text-sm text-slate-500">
                      Payment status
                    </span>

                    <StatusBadge status={paymentStatus} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="text-sm text-slate-500">
                      Payment method
                    </span>

                    <span className="text-right text-sm font-semibold text-slate-800">
                      {paymentMethod}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="text-sm text-slate-500">
                      Booking created
                    </span>

                    <span className="text-right text-sm font-medium text-slate-800">
                      {createdAt}
                    </span>
                  </div>
                </div>
              </section>
            </Reveal>
          </div>

          {/* Payment Summary */}
          <Reveal delay={0.1}>
            <aside className="lg:sticky lg:top-24">
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <CreditCard size={19} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        Payment Summary
                      </h2>

                      <p className="mt-0.5 text-xs text-slate-500">
                        Booking cost breakdown
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500">
                        Turf booking
                      </span>

                      <span className="font-semibold text-slate-800">
                        {formatCurrency(bookingPrice)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500">
                        Service fee
                      </span>

                      <span className="font-semibold text-slate-800">
                        {formatCurrency(serviceFee)}
                      </span>
                    </div>

                    <div className="border-t border-dashed border-slate-200 pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-semibold text-slate-900">
                          Total Amount
                        </span>

                        <span className="text-2xl font-bold tracking-tight text-emerald-600">
                          {formatCurrency(totalPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Status */}
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        paymentStatus === "paid"
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-amber-100 text-amber-600"
                      }`}
                    >
                      {paymentStatus === "paid" ? (
                        <CheckCircle2 size={20} />
                      ) : (
                        <CircleDollarSign size={20} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">
                        Payment Status
                      </p>

                      <p className="mt-1 text-sm font-bold text-slate-800">
                        {formatStatus(paymentStatus)}
                      </p>
                    </div>
                  </div>

                  {paymentStatus !== "paid" && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                      <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <p className="text-xs leading-5 text-amber-800">
                        This booking is currently marked as{" "}
                        <strong>{paymentStatus}</strong>. Payment
                        confirmation depends on verified transaction
                        records.
                      </p>
                    </div>
                  )}

                  {paymentStatus === "paid" && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                      <ShieldCheck
                        size={17}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <p className="text-xs leading-5 text-emerald-800">
                        This booking is marked as paid.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </aside>
          </Reveal>
        </div>

        {/* Footer Information */}
        <Reveal>
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <CalendarCheck
                size={15}
                className="shrink-0 text-emerald-600"
              />
              Booking information retrieved from Khelaro.
            </div>

            <Link
              to="/dashboard/bookings"
              className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-emerald-600 transition hover:text-emerald-700"
            >
              View all bookings
              <ArrowLeft
                size={14}
                className="rotate-180"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </main>
  );
};

export default BookingDetails;
