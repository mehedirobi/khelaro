import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Clock3,
  CreditCard,
  Globe,
  Loader2,
  MapPin,
  Receipt,
  RefreshCw,
  Search,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import useAuth from "../hooks/useAuth";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const TABS = ["All", "Upcoming", "Completed", "Cancelled"];

const STATUS_STYLES = {
  Upcoming: "bg-blue-50 text-blue-700 ring-blue-600/10",
  Completed: "bg-green-50 text-green-700 ring-green-600/10",
  Cancelled: "bg-red-50 text-red-600 ring-red-600/10",
};

const PAYMENT_STYLES = {
  paid: "bg-green-50 text-green-700",
  unpaid: "bg-amber-50 text-amber-700",
  pending: "bg-amber-50 text-amber-700",
  failed: "bg-red-50 text-red-600",
  refunded: "bg-purple-50 text-purple-700",
};

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const value = String(date);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  const parsedDate = match
    ? new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3])
      )
    : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "N/A";

  const match = /^(\d{1,2}):(\d{2})$/.exec(String(time));

  if (!match) return String(time);

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours > 23 || minutes > 59) return String(time);

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getBookingDate = (date) => {
  if (!date) return null;

  const value = String(date);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  const parsedDate = match
    ? new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3])
      )
    : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  parsedDate.setHours(0, 0, 0, 0);

  return parsedDate;
};

const getDisplayStatus = (booking) => {
  const status = String(booking?.status || "")
    .trim()
    .toLowerCase();

  if (["cancelled", "canceled"].includes(status)) {
    return "Cancelled";
  }

  if (status === "completed") {
    return "Completed";
  }

  const bookingDate = getBookingDate(booking?.date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (bookingDate && bookingDate < today) {
    return "Completed";
  }

  return "Upcoming";
};

const getBookingReference = (booking) => {
  const id = booking?.bookingId || booking?._id || booking?.id;

  return id
    ? `KHL-${String(id).slice(-6).toUpperCase()}`
    : "Booking";
};

const getPaymentStatus = (status) => {
  const normalized = String(status || "unpaid").toLowerCase();

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const formatPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "N/A";

  return `৳${amount.toLocaleString("en-BD")}`;
};

const getStatusStyle = (status) =>
  STATUS_STYLES[status] ||
  "bg-gray-50 text-gray-600 ring-gray-500/10";

const getPaymentStyle = (status) =>
  PAYMENT_STYLES[String(status || "unpaid").toLowerCase()] ||
  "bg-gray-50 text-gray-600";

const getBookingKey = (booking, index) =>
  booking?._id ||
  booking?.bookingId ||
  booking?.id ||
  `booking-${index}`;

const formatError = (error) =>
  error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";

// --------------------------------------------------
// Animation Variants
// --------------------------------------------------

const createContainerVariants = (reduceMotion) => ({
  hidden: {},
  visible: {
    transition: reduceMotion
      ? { duration: 0 }
      : {
          staggerChildren: 0.07,
          delayChildren: 0.04,
        },
  },
});

const createItemVariants = (reduceMotion) => ({
  hidden: reduceMotion
    ? { opacity: 1 }
    : { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: reduceMotion
      ? { duration: 0 }
      : {
          duration: 0.38,
          ease: [0.22, 1, 0.36, 1],
        },
  },
});

// --------------------------------------------------
// Statistics Card
// --------------------------------------------------

const StatCard = ({
  icon: Icon,
  label,
  value,
  description,
  iconStyle,
  reduceMotion,
}) => (
  <motion.article
    variants={createItemVariants(reduceMotion)}
    whileHover={
      reduceMotion
        ? undefined
        : { y: -3, transition: { duration: 0.2 } }
    }
    className="
      group min-w-0 rounded-2xl border border-slate-200/80
      bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.025)]
      transition-shadow duration-300
      hover:border-slate-300 hover:shadow-md
      sm:p-5
    "
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500 sm:text-sm">
          {label}
        </p>

        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
          {value}
        </p>

        <p className="mt-1 text-[11px] leading-5 text-slate-400 sm:text-xs">
          {description}
        </p>
      </div>

      <div
        className={`
          flex h-10 w-10 shrink-0 items-center
          justify-center rounded-xl transition-transform
          duration-300 group-hover:scale-105 sm:h-11 sm:w-11
          ${iconStyle}
        `}
      >
        <Icon size={19} strokeWidth={2} aria-hidden="true" />
      </div>
    </div>
  </motion.article>
);

// --------------------------------------------------
// Booking Card
// --------------------------------------------------

const BookingCard = ({ booking, reduceMotion }) => {
  const status = getDisplayStatus(booking);

  const paymentStatus = String(
    booking?.paymentStatus || "unpaid"
  ).toLowerCase();

  const location =
    booking?.turfLocation ||
    booking?.location ||
    "Location unavailable";

  const bookingId =
    booking?._id || booking?.bookingId || booking?.id;

  const bookingName =
    booking?.turfName || "Turf Reservation";

  const cardVariants = createItemVariants(reduceMotion);

  return (
    <motion.article
      layout={!reduceMotion}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -8, scale: 0.985 }
      }
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -2,
              transition: { duration: 0.2 },
            }
      }
      className="
        group overflow-hidden rounded-2xl
        border border-slate-200/80 bg-white
        shadow-[0_2px_12px_rgba(15,23,42,0.025)]
        transition-colors duration-200
        hover:border-green-200 hover:shadow-md
      "
    >
      {/* Card Header */}

      <div
        className="
          flex flex-wrap items-center justify-between
          gap-3 border-b border-slate-100
          bg-slate-50/50 px-4 py-3.5
          sm:px-5
        "
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <span
            className={`
              inline-flex items-center gap-1.5
              rounded-full px-2.5 py-1
              text-[10px] font-bold ring-1 ring-inset
              sm:text-[11px]
              ${getStatusStyle(status)}
            `}
          >
            <span
              className="h-1.5 w-1.5 rounded-full bg-current"
              aria-hidden="true"
            />
            {status}
          </span>

          <span className="truncate font-mono text-[10px] font-semibold tracking-wide text-slate-400 sm:text-xs">
            {getBookingReference(booking)}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 sm:text-xs">
          <CalendarDays
            size={14}
            className="shrink-0 text-slate-400"
            aria-hidden="true"
          />
          {formatDate(booking?.date)}
        </span>
      </div>

      {/* Card Body */}

      <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_190px] lg:gap-6">
        {/* Booking Details */}

        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0 items-center
                justify-center rounded-xl
                bg-green-50 text-green-700
                transition-colors duration-200
                group-hover:bg-green-100
                sm:h-11 sm:w-11
              "
            >
              <CalendarCheck size={20} aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="break-words text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {bookingName}
              </h2>

              <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-slate-500 sm:text-sm">
                <MapPin
                  size={14}
                  className="mt-0.5 shrink-0 text-green-600"
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">{location}</span>
              </p>
            </div>
          </div>

          {/* Booking Information */}

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            <div
              className="
                flex min-w-0 items-center gap-3
                rounded-xl border border-slate-100
                bg-slate-50/70 p-3
              "
            >
              <div
                className="
                  flex h-9 w-9 shrink-0 items-center
                  justify-center rounded-lg
                  bg-white text-green-700 shadow-sm
                "
              >
                <CalendarDays size={17} aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-medium text-slate-400">
                  Booking Date
                </p>

                <p className="mt-1 truncate text-xs font-bold text-slate-700 sm:text-sm">
                  {formatDate(booking?.date)}
                </p>
              </div>
            </div>

            <div
              className="
                flex min-w-0 items-center gap-3
                rounded-xl border border-slate-100
                bg-slate-50/70 p-3
              "
            >
              <div
                className="
                  flex h-9 w-9 shrink-0 items-center
                  justify-center rounded-lg
                  bg-white text-green-700 shadow-sm
                "
              >
                <Clock3 size={17} aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-medium text-slate-400">
                  Playing Time
                </p>

                <p className="mt-1 truncate text-xs font-bold text-slate-700 sm:text-sm">
                  {formatTime(booking?.startTime)}
                  {" – "}
                  {formatTime(booking?.endTime)}
                </p>
              </div>
            </div>
          </div>

          {/* Payment Status */}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <CreditCard
              size={14}
              className="text-slate-400"
              aria-hidden="true"
            />

            <span className="text-[11px] font-medium text-slate-500">
              Payment
            </span>

            <span
              className={`
                inline-flex items-center gap-1.5
                rounded-full px-2.5 py-1
                text-[10px] font-bold
                ${getPaymentStyle(paymentStatus)}
              `}
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-current"
                aria-hidden="true"
              />
              {getPaymentStatus(booking?.paymentStatus)}
            </span>
          </div>
        </div>

        {/* Amount and Action */}

        <div
          className="
            flex items-center justify-between gap-4
            border-t border-slate-100 pt-4
            lg:flex-col lg:items-end lg:justify-between
            lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0
          "
        >
          <div className="lg:text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Total Amount
            </p>

            <p className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {formatPrice(booking?.price)}
            </p>

            <p className="mt-1 text-[10px] text-slate-400">
              Booking total
            </p>
          </div>

          {bookingId ? (
            <Link
              to={`/dashboard/bookings/${encodeURIComponent(
                String(bookingId)
              )}`}
              className={`
                inline-flex h-10 shrink-0 items-center
                justify-center gap-2 rounded-xl
                border border-green-100 bg-green-50
                px-3.5 text-xs font-bold text-green-800
                transition-all duration-200
                hover:border-green-700 hover:bg-green-700
                hover:text-white
                sm:px-4 sm:text-sm
                ${focusClass}
              `}
            >
              View Details
              <ChevronRight size={15} aria-hidden="true" />
            </Link>
          ) : (
            <span className="text-xs text-slate-400">
              Details unavailable
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
};

// --------------------------------------------------
// Loading State
// --------------------------------------------------

const LoadingState = () => (
  <div
    className="
      flex min-h-[280px] flex-col items-center
      justify-center rounded-2xl border
      border-slate-200/80 bg-white px-5 py-16
    "
    role="status"
    aria-live="polite"
  >
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50">
      <Loader2
        size={23}
        className="animate-spin text-green-700"
        aria-hidden="true"
      />
    </div>

    <p className="mt-4 text-sm font-bold text-slate-700">
      Loading your bookings
    </p>

    <p className="mt-1 text-xs text-slate-400">
      Please wait while we fetch your reservations.
    </p>
  </div>
);

// --------------------------------------------------
// Error State
// --------------------------------------------------

const ErrorState = ({ error, onRetry, retrying }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="
      flex min-h-[280px] flex-col items-center
      justify-center rounded-2xl border
      border-red-100 bg-white px-5 py-12 text-center
    "
    role="alert"
  >
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
      <XCircle size={23} aria-hidden="true" />
    </div>

    <h2 className="mt-4 text-base font-bold text-slate-900">
      Unable to load bookings
    </h2>

    <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
      {error}
    </p>

    <button
      type="button"
      onClick={onRetry}
      disabled={retrying}
      className={`
        mt-5 inline-flex h-10 items-center
        justify-center gap-2 rounded-xl
        bg-green-700 px-5 text-xs font-bold
        text-white transition hover:bg-green-800
        disabled:cursor-not-allowed disabled:opacity-60
        ${focusClass}
      `}
    >
      <RefreshCw
        size={14}
        className={retrying ? "animate-spin" : ""}
        aria-hidden="true"
      />
      Try Again
    </button>
  </motion.div>
);

// --------------------------------------------------
// Empty State
// --------------------------------------------------

const EmptyState = ({ hasBookings, onClear }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="
      flex min-h-[300px] flex-col items-center
      justify-center rounded-2xl border
      border-slate-200/80 bg-white px-5 py-14 text-center
    "
  >
    <div
      className="
        flex h-16 w-16 items-center
        justify-center rounded-2xl
        bg-green-50 text-green-700
      "
    >
      <CalendarDays size={27} aria-hidden="true" />
    </div>

    <h2 className="mt-5 text-lg font-bold tracking-tight text-slate-900">
      {hasBookings ? "No matching bookings" : "No bookings yet"}
    </h2>

    <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500 sm:text-sm">
      {hasBookings
        ? "We couldn't find any reservations matching your current filters. Try changing your search or status."
        : "Your reservations will appear here. Explore available turfs and book your next game."}
    </p>

    {hasBookings ? (
      <button
        type="button"
        onClick={onClear}
        className={`
          mt-5 inline-flex h-10 items-center
          gap-2 rounded-xl border border-slate-200
          bg-white px-4 text-xs font-bold text-slate-600
          transition hover:border-green-200 hover:bg-green-50
          hover:text-green-800
          ${focusClass}
        `}
      >
        <X size={14} aria-hidden="true" />
        Clear Filters
      </button>
    ) : (
      <Link
        to="/turfs"
        className={`
          mt-6 inline-flex h-11 items-center
          gap-2 rounded-xl bg-green-700
          px-5 text-sm font-bold text-white
          transition hover:bg-green-800
          ${focusClass}
        `}
      >
        <Globe size={16} aria-hidden="true" />
        Explore Turfs
        <ArrowRight size={15} aria-hidden="true" />
      </Link>
    )}
  </motion.div>
);

// --------------------------------------------------
// Main My Bookings Component
// --------------------------------------------------

const MyBookings = () => {
  const { currentUser } = useAuth();
  const reduceMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const userEmail =
    currentUser?.email?.trim().toLowerCase() || "";

  // ------------------------------------------------
  // Fetch Bookings
  // ------------------------------------------------

  useEffect(() => {
    const controller = new AbortController();

    const fetchMyBookings = async () => {
      if (!userEmail) {
        setBookings([]);
        setLoading(false);
        setError("");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/bookings/user/${encodeURIComponent(userEmail)}`,
          {
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data?.message || "Failed to fetch bookings."
          );
        }

        const bookingList = Array.isArray(data?.bookings)
          ? data.bookings
          : Array.isArray(data)
            ? data
            : [];

        if (!controller.signal.aborted) {
          setBookings(bookingList);
        }
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("My bookings error:", err);

        if (!controller.signal.aborted) {
          setError(formatError(err));
          setBookings([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMyBookings();

    return () => controller.abort();
  }, [userEmail, retryCount]);

  // ------------------------------------------------
  // Retry
  // ------------------------------------------------

  const handleRetry = useCallback(() => {
    setRetryCount((previous) => previous + 1);
  }, []);

  // ------------------------------------------------
  // Booking Statistics
  // ------------------------------------------------

  const stats = useMemo(() => {
    const result = {
      All: bookings.length,
      Upcoming: 0,
      Completed: 0,
      Cancelled: 0,
    };

    bookings.forEach((booking) => {
      result[getDisplayStatus(booking)] += 1;
    });

    return result;
  }, [bookings]);

  // ------------------------------------------------
  // Search and Filtering
  // ------------------------------------------------

  const filteredBookings = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return bookings
      .filter((booking) => {
        const status = getDisplayStatus(booking);

        if (activeTab !== "All" && status !== activeTab) {
          return false;
        }

        if (!searchText) return true;

        const searchableText = [
          booking?.bookingId,
          booking?._id,
          booking?.id,
          booking?.turfName,
          booking?.turfLocation,
          booking?.location,
          booking?.ownerEmail,
          booking?.status,
          booking?.paymentStatus,
          booking?.date,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(searchText);
      })
      .sort((a, b) => {
        const dateA = new Date(
          a?.createdAt || a?.date || 0
        ).getTime();

        const dateB = new Date(
          b?.createdAt || b?.date || 0
        ).getTime();

        return (
          (Number.isFinite(dateB) ? dateB : 0) -
          (Number.isFinite(dateA) ? dateA : 0)
        );
      });
  }, [bookings, activeTab, search]);

  // ------------------------------------------------
  // Clear Filters
  // ------------------------------------------------

  const clearFilters = useCallback(() => {
    setActiveTab("All");
    setSearch("");
  }, []);

  const hasActiveFilters = Boolean(search.trim()) || activeTab !== "All";

  // ------------------------------------------------
  // User Information
  // ------------------------------------------------

  const userName =
    currentUser?.displayName?.trim() ||
    currentUser?.name?.trim() ||
    userEmail.split("@")[0] ||
    "there";

  // ------------------------------------------------
  // Render
  // ------------------------------------------------

  return (
    <main className="mx-auto w-full max-w-[1440px]">
      {/* ==========================================
          PAGE HEADER
      ========================================== */}

      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-7 sm:mb-8"
      >
        {/* Top Navigation */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className={`
              group inline-flex items-center gap-2
              text-xs font-semibold text-slate-500
              transition-colors hover:text-green-800
              sm:text-sm
              ${focusClass}
            `}
          >
            <span
              className="
                flex h-8 w-8 items-center justify-center
                rounded-lg border border-slate-200
                bg-white transition-all duration-200
                group-hover:border-green-200
                group-hover:bg-green-50
              "
            >
              <ArrowLeft size={15} aria-hidden="true" />
            </span>

            Back to Home
          </Link>

          <span
            className="
              inline-flex items-center gap-2
              rounded-full border border-green-100
              bg-green-50/70 px-3 py-1.5
              text-[10px] font-bold uppercase
              tracking-wider text-green-800
            "
          >
            <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
            My Account
          </span>
        </div>

        {/* Title and CTA */}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-green-50 text-green-700">
                <CalendarCheck size={15} aria-hidden="true" />
              </div>

              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-green-700 sm:text-xs">
                Reservation Management
              </p>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
              My Bookings
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-6 text-slate-500 sm:text-sm">
              Hi {userName}, track your reservations, check
              booking details and manage your game schedule.
            </p>
          </div>

          <Link
            to="/turfs"
            className={`
              inline-flex h-11 shrink-0 items-center
              justify-center gap-2 self-start
              rounded-xl bg-green-700 px-4
              text-xs font-bold text-white
              shadow-sm shadow-green-700/10
              transition-all duration-200
              hover:-translate-y-0.5 hover:bg-green-800
              hover:shadow-md hover:shadow-green-700/15
              sm:self-auto sm:px-5 sm:text-sm
              ${focusClass}
            `}
          >
            <Globe size={16} aria-hidden="true" />
            Find a Turf
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </motion.header>

      {/* ==========================================
          STATISTICS
      ========================================== */}

      <motion.section
        variants={createContainerVariants(reduceMotion)}
        initial="hidden"
        animate="visible"
        aria-label="Booking statistics"
        className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatCard
          icon={Receipt}
          label="Total Bookings"
          value={loading ? "—" : stats.All}
          description="All reservations"
          iconStyle="bg-green-50 text-green-700"
          reduceMotion={reduceMotion}
        />

        <StatCard
          icon={CalendarCheck}
          label="Upcoming"
          value={loading ? "—" : stats.Upcoming}
          description="Scheduled games"
          iconStyle="bg-blue-50 text-blue-700"
          reduceMotion={reduceMotion}
        />

        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={loading ? "—" : stats.Completed}
          description="Finished games"
          iconStyle="bg-emerald-50 text-emerald-700"
          reduceMotion={reduceMotion}
        />

        <StatCard
          icon={XCircle}
          label="Cancelled"
          value={loading ? "—" : stats.Cancelled}
          description="Cancelled reservations"
          iconStyle="bg-red-50 text-red-600"
          reduceMotion={reduceMotion}
        />
      </motion.section>

      {/* ==========================================
          FILTERS AND SEARCH
      ========================================== */}

      <section
        className="
          mb-6 rounded-2xl border border-slate-200/80
          bg-white p-3.5 shadow-[0_2px_12px_rgba(15,23,42,0.025)]
          sm:p-4
        "
      >
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Status Tabs */}

          <div
            className="
              flex max-w-full items-center gap-1
              overflow-x-auto pb-1
              scrollbar-none
            "
            role="group"
            aria-label="Filter bookings by status"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={isActive}
                  className={`
                    relative inline-flex shrink-0
                    items-center gap-2 rounded-xl
                    px-3 py-2.5 text-xs font-bold
                    transition-colors duration-200
                    sm:px-4 sm:text-sm
                    ${focusClass}
                    ${
                      isActive
                        ? "text-white"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    }
                  `}
                >
                  {isActive && (
                    <motion.span
                      layoutId="booking-active-tab"
                      className="absolute inset-0 rounded-xl bg-green-700 shadow-sm"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : {
                              type: "spring",
                              stiffness: 400,
                              damping: 32,
                            }
                      }
                    />
                  )}

                  <span className="relative z-10">{tab}</span>

                  <span
                    className={`
                      relative z-10 rounded-md px-1.5
                      py-0.5 text-[10px] font-bold
                      ${
                        isActive
                          ? "bg-white/15 text-white"
                          : "bg-slate-100 text-slate-500"
                      }
                    `}
                  >
                    {loading ? "—" : stats[tab]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search */}

          <div className="relative w-full xl:max-w-[300px]">
            <Search
              size={17}
              aria-hidden="true"
              className="
                pointer-events-none absolute left-3.5
                top-1/2 -translate-y-1/2 text-slate-400
              "
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search turf or booking ID..."
              aria-label="Search bookings"
              className={`
                h-11 w-full rounded-xl
                border border-slate-200
                bg-slate-50/70 pl-10 pr-10
                text-xs font-medium text-slate-800
                outline-none transition-all duration-200
                placeholder:font-normal placeholder:text-slate-400
                hover:border-slate-300
                focus:border-green-500 focus:bg-white
                focus:ring-4 focus:ring-green-500/10
                sm:text-sm
              `}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="
                  absolute right-3 top-1/2
                  -translate-y-1/2 rounded-md
                  p-1 text-slate-400 transition
                  hover:bg-slate-100 hover:text-slate-700
                "
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Summary */}

        <div
          className="
            mt-3 flex flex-wrap items-center
            justify-between gap-2 border-t
            border-slate-100 pt-3
          "
        >
          <p className="text-[11px] text-slate-400 sm:text-xs">
            Showing{" "}
            <span className="font-bold text-slate-700">
              {loading ? "—" : filteredBookings.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-slate-700">
              {loading ? "—" : bookings.length}
            </span>{" "}
            bookings
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className={`
                inline-flex items-center gap-1.5
                text-[11px] font-bold text-green-700
                transition hover:text-green-900
                sm:text-xs
                ${focusClass}
              `}
            >
              <RefreshCw size={12} aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* ==========================================
          BOOKING RESULTS
      ========================================== */}

      <section aria-label="Your bookings">
        {/* Section Heading */}

        {!loading && !error && filteredBookings.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-800 sm:text-base">
                Reservation History
              </h2>

              <p className="mt-1 text-[11px] text-slate-400">
                Your latest booking activity
              </p>
            </div>

            <span
              className="
                rounded-lg border border-slate-200
                bg-white px-2.5 py-1.5
                text-[10px] font-semibold text-slate-500
              "
            >
              {filteredBookings.length}{" "}
              {filteredBookings.length === 1 ? "result" : "results"}
            </span>
          </div>
        )}

        {/* Loading */}

        {loading && <LoadingState />}

        {/* Error */}

        {!loading && error && (
          <ErrorState
            error={error}
            onRetry={handleRetry}
            retrying={loading}
          />
        )}

        {/* Results */}

        {!loading && !error && (
          <AnimatePresence mode="wait">
            {filteredBookings.length > 0 ? (
              <motion.div
                key={`${activeTab}-${search}`}
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {filteredBookings.map((booking, index) => (
                  <BookingCard
                    key={getBookingKey(booking, index)}
                    booking={booking}
                    reduceMotion={reduceMotion}
                  />
                ))}
              </motion.div>
            ) : (
              <EmptyState
                key="empty-bookings"
                hasBookings={bookings.length > 0}
                onClear={clearFilters}
              />
            )}
          </AnimatePresence>
        )}
      </section>

      {/* ==========================================
          BOTTOM INFORMATION
      ========================================== */}

      {!loading && !error && bookings.length > 0 && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="
            mt-7 flex flex-col gap-3
            rounded-2xl border border-green-100/80
            bg-green-50/50 p-4
            sm:flex-row sm:items-center sm:justify-between
            sm:px-5
          "
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-green-700 shadow-sm">
              <Sparkles size={17} aria-hidden="true" />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-800">
                Planning your next game?
              </p>

              <p className="mt-1 text-[11px] leading-5 text-slate-500">
                Explore available turfs and find a suitable playing slot.
              </p>
            </div>
          </div>

          <Link
            to="/turfs"
            className={`
              inline-flex shrink-0 items-center gap-1.5
              self-start text-xs font-bold text-green-800
              transition-all hover:gap-2.5
              sm:self-center
              ${focusClass}
            `}
          >
            Explore Turfs
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </motion.div>
      )}
    </main>
  );
};

export default MyBookings;