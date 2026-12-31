
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  Wallet,
  TrendingUp,
  CalendarDays,
  CalendarCheck,
  Loader2,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  AlertCircle,
  ArrowUpRight,
  Receipt,
  Filter,
  XCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import AuthContext from "../contexts/AuthContext";
import { auth } from "../firebase/firebase.config";

// ==========================================
// Configuration
// ==========================================

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const PAYMENT_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
  { value: "cancelled", label: "Cancelled" },
];

const PAYMENT_STYLES = {
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  unpaid: "border-amber-200 bg-amber-50 text-amber-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  failed: "border-red-200 bg-red-50 text-red-700",
  refunded: "border-violet-200 bg-violet-50 text-violet-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

// ==========================================
// Utility functions
// ==========================================

const normalizeStatus = (status) =>
  String(status || "unknown").toLowerCase().trim();

const getPaymentStatus = (booking) =>
  normalizeStatus(booking?.paymentStatus || "unpaid");

const getBookingStatus = (booking) =>
  normalizeStatus(booking?.status);

const getAmount = (booking) => {
  const amount = Number(
    booking?.price ??
    booking?.totalPrice ??
    booking?.amount ??
    0
  );

  return Number.isFinite(amount) && amount >= 0
    ? amount
    : 0;
};

const formatCurrency = (amount) => {
  const value = Number(amount || 0);

  return `৳${(Number.isFinite(value) ? value : 0).toLocaleString(
    "en-BD",
    {
      maximumFractionDigits: 2,
    }
  )}`;
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  // Keep date-only values in local calendar time.
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    const [year, month, day] = value.split("-").map(Number);

    return new Intl.DateTimeFormat("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(year, month - 1, day));
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const getPaymentStyle = (status) =>
  PAYMENT_STYLES[normalizeStatus(status)] ||
  "border-slate-200 bg-slate-50 text-slate-600";

const getErrorMessage = async (response) => {
  try {
    const data = await response.json();

    return (
      data?.message ||
      data?.error ||
      `Request failed (${response.status}).`
    );
  } catch {
    return `Request failed (${response.status}).`;
  }
};

const getRecordDate = (booking) => {
  const date = new Date(
    booking?.createdAt || booking?.date || 0
  ).getTime();

  return Number.isFinite(date) ? date : 0;
};

// ==========================================
// Reusable animation
// ==========================================

const Reveal = ({
  children,
  className = "",
  delay = 0,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={
        shouldReduceMotion
          ? false
          : {
              opacity: 0,
              y: -20,
            }
      }
      whileInView={shouldReduceMotion ? undefined : {
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.08,
      }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.45,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
};

// ==========================================
// Loading component
// ==========================================

const RevenueLoader = () => (
  <div className="flex min-h-[360px] flex-col items-center justify-center px-4">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
      <Loader2
        size={25}
        className="animate-spin text-emerald-600"
      />
    </div>

    <h2 className="mt-5 text-base font-semibold text-slate-900">
      Loading revenue
    </h2>

    <p className="mt-1 text-center text-sm text-slate-500">
      Please wait while we fetch your revenue information.
    </p>
  </div>
);

// ==========================================
// Error component
// ==========================================

const ErrorState = ({
  message,
  onRetry,
  loading,
}) => (
  <div className="flex min-h-[360px] items-center justify-center px-3">
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
        <AlertCircle size={27} />
      </div>

      <h2 className="mt-5 text-lg font-bold text-slate-900">
        Unable to load revenue
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        disabled={loading}
        className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <RefreshCw
          size={16}
          className={loading ? "animate-spin" : ""}
        />
        Try again
      </button>
    </div>
  </div>
);

// ==========================================
// Statistics card
// ==========================================

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
  delay = 0,
}) => (
  <Reveal
    delay={delay}
    className="h-full"
  >
    <article className="group h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-slate-200/50 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </p>

          <p className="mt-2 text-xs leading-5 text-slate-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${iconStyle}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </article>
  </Reveal>
);

// ==========================================
// Payment status badge
// ==========================================

const PaymentBadge = ({ status }) => {
  const normalized = normalizeStatus(status);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${getPaymentStyle(
        normalized
      )}`}
    >
      {normalized}
    </span>
  );
};

// ==========================================
// Empty state
// ==========================================

const EmptyState = ({
  hasBookings,
  onClear,
}) => (
  <div className="py-12 text-center">
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
      <Receipt size={25} />
    </div>

    <h3 className="mt-4 font-semibold text-slate-900">
      {hasBookings
        ? "No matching payment records"
        : "No payment records yet"}
    </h3>

    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
      {hasBookings
        ? "Try changing your search term or payment status filter."
        : "Payment information for your customer bookings will appear here."}
    </p>

    {hasBookings && (
      <button
        type="button"
        onClick={onClear}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
      >
        <XCircle size={15} />
        Clear filters
      </button>
    )}
  </div>
);

// ==========================================
// Payment history item
// ==========================================

const PaymentItem = ({
  booking,
  index,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const paymentStatus = getPaymentStatus(booking);

  return (
    <motion.div
      initial={
        shouldReduceMotion
          ? false
          : {
              opacity: 0,
              y: -20,
            }
      }
      whileInView={
        shouldReduceMotion
          ? undefined
          : { opacity: 1, y: 0 }
      }
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.3,
        delay: shouldReduceMotion
          ? 0
          : Math.min(index * 0.025, 0.12),
      }}
      className="group flex flex-col justify-between gap-4 border-b border-slate-100 py-5 transition-colors last:border-b-0 hover:bg-slate-50/70 sm:flex-row sm:items-center sm:px-3"
    >
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Receipt size={19} />
        </div>

        <div className="min-w-0">
          <h3 className="break-words text-sm font-semibold text-slate-900">
            {booking.turfName || "Turf Booking"}
          </h3>

          <p className="mt-1 break-all text-sm text-slate-500">
            {booking.userName ||
              booking.userEmail ||
              "Customer"}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
            <span>
              {formatDate(booking.date || booking.createdAt)}
            </span>

            {booking.startTime && (
              <>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span>{booking.startTime}</span>
              </>
            )}

            {booking._id && (
              <>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span className="max-w-[160px] truncate">
                  ID: {booking._id}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:justify-end sm:border-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="text-lg font-bold text-slate-900">
            {formatCurrency(getAmount(booking))}
          </p>

          <div className="mt-1">
            <PaymentBadge status={paymentStatus} />
          </div>
        </div>

        <ArrowUpRight
          size={17}
          className="shrink-0 text-slate-300 transition group-hover:text-emerald-600"
        />
      </div>
    </motion.div>
  );
};

// ==========================================
// Main Owner Revenue component
// ==========================================

const OwnerRevenue = () => {
  const { currentUser } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const userEmail = currentUser?.email;

  // ========================================
  // Fetch revenue data
  // ========================================

  const fetchRevenue = useCallback(
    async (signal) => {
      if (!userEmail) {
        setBookings([]);
        setError("Please sign in to view your revenue.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const firebaseUser = auth.currentUser;

        if (!firebaseUser) {
          throw new Error(
            "Authentication session not found. Please sign in again."
          );
        }

        const token = await firebaseUser.getIdToken();

        if (signal?.aborted) return;

        if (!token) {
          throw new Error(
            "Authentication failed. Please sign in again."
          );
        }

        const headers = {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        };

        // ------------------------------------
        // Fetch owner turfs
        // ------------------------------------

        const turfResponse = await fetch(
          `${API_URL}/owner/turfs/${encodeURIComponent(
            userEmail
          )}`,
          {
            signal,
            headers,
          }
        );

        if (!turfResponse.ok) {
          throw new Error(
            await getErrorMessage(turfResponse)
          );
        }

        const turfData = await turfResponse.json();

        if (turfData?.success === false) {
          throw new Error(
            turfData.message ||
            turfData.error ||
            "Unable to load your turfs."
          );
        }

        // Supports both:
        // 1. Direct array response
        // 2. { turfs: [] } response

        const turfs = Array.isArray(turfData)
          ? turfData
          : turfData?.turfs;

        if (!Array.isArray(turfs)) {
          throw new Error(
            "The server returned an invalid turf list."
          );
        }

        if (signal?.aborted) return;

        const validTurfs = turfs.filter(
          (turf) => turf?._id
        );

        if (validTurfs.length === 0) {
          setBookings([]);
          return;
        }

        // ------------------------------------
        // Fetch bookings for each turf
        // ------------------------------------

        const results = await Promise.allSettled(
          validTurfs.map(async (turf) => {
            const response = await fetch(
              `${API_URL}/bookings/turf/${encodeURIComponent(
                turf._id
              )}`,
              {
                signal,
                headers,
              }
            );

            if (!response.ok) {
              throw new Error(
                `Could not load bookings for ${
                  turf.name || "a turf"
                }.`
              );
            }

            const data = await response.json();

            // Support direct array or wrapped response.
            const bookingList = Array.isArray(data)
              ? data
              : data?.bookings;

            if (!Array.isArray(bookingList)) {
              throw new Error(
                "Invalid booking data received."
              );
            }

            return bookingList.map((booking) => ({
              ...booking,
              turfName:
                booking.turfName ||
                turf.name ||
                "Turf Booking",
              turfId: booking.turfId || turf._id,
            }));
          })
        );

        if (signal?.aborted) return;

        // ------------------------------------
        // Collect successful requests
        // ------------------------------------

        const allBookings = [];

        let failedCount = 0;
        let successfulCount = 0;

        results.forEach((result) => {
          if (result.status === "fulfilled") {
            successfulCount += 1;
            allBookings.push(...result.value);
          } else if (
            result.reason?.name !== "AbortError"
          ) {
            failedCount += 1;

            console.error(
              "Revenue booking request failed:",
              result.reason
            );
          }
        });

        if (
          successfulCount === 0 &&
          failedCount > 0
        ) {
          throw new Error(
            "Unable to load bookings for your turfs. Please try again."
          );
        }

        // ------------------------------------
        // Deduplicate bookings
        // ------------------------------------

        const uniqueBookings = [
          ...new Map(
            allBookings.map((booking, index) => [
              booking._id ||
                `${booking.turfId}-${booking.date}-${booking.startTime}-${index}`,
              booking,
            ])
          ).values(),
        ];

        // ------------------------------------
        // Sort newest records first
        // ------------------------------------

        uniqueBookings.sort(
          (a, b) => getRecordDate(b) - getRecordDate(a)
        );

        setBookings(uniqueBookings);

        if (failedCount > 0) {
          const message =
            `${failedCount} turf booking request(s) failed. ` +
            "Some revenue figures may be incomplete.";

          setError(message);
          toast.error(message);
        }
      } catch (err) {
        if (
          err?.name === "AbortError" ||
          signal?.aborted
        ) {
          return;
        }

        console.error("Owner revenue error:", err);

        const message =
          err.message || "Failed to load revenue.";

        setError(message);
        toast.error(message);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [userEmail]
  );

  // ========================================
  // Fetch lifecycle
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    // The effect intentionally starts the data request and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRevenue(controller.signal);

    return () => controller.abort();
  }, [fetchRevenue, refreshKey]);

  // ========================================
  // Refresh
  // ========================================

  const handleRefresh = () => {
    if (loading) return;

    setRefreshKey((previous) => previous + 1);
  };

  // ========================================
  // Revenue calculations
  // ========================================

  const stats = useMemo(() => {
    const paidBookings = bookings.filter(
      (booking) =>
        getPaymentStatus(booking) === "paid" &&
        getBookingStatus(booking) !== "cancelled"
    );

    const confirmedBookings = bookings.filter(
      (booking) =>
        getBookingStatus(booking) === "confirmed"
    );

    const cancelledBookings = bookings.filter(
      (booking) =>
        getBookingStatus(booking) === "cancelled"
    );

    const unpaidConfirmedBookings =
      confirmedBookings.filter(
        (booking) =>
          getPaymentStatus(booking) !== "paid"
      );

    const totalPaidRevenue = paidBookings.reduce(
      (total, booking) =>
        total + getAmount(booking),
      0
    );

    const confirmedBookingValue =
      confirmedBookings.reduce(
        (total, booking) =>
          total + getAmount(booking),
        0
      );

    const unpaidConfirmedValue =
      unpaidConfirmedBookings.reduce(
        (total, booking) =>
          total + getAmount(booking),
        0
      );

    return {
      totalPaidRevenue,
      paidCount: paidBookings.length,
      confirmedCount: confirmedBookings.length,
      confirmedBookingValue,
      unpaidConfirmedValue,
      cancelledCount: cancelledBookings.length,
      totalBookings: bookings.length,
    };
  }, [bookings]);

  // ========================================
  // Search and filter
  // ========================================

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const paymentStatus = getPaymentStatus(booking);

      const matchesPayment =
        paymentFilter === "all" ||
        paymentStatus === paymentFilter;

      const searchableText = [
        booking.turfName,
        booking.turfLocation,
        booking.userName,
        booking.userEmail,
        booking.userPhone,
        booking._id,
        booking.date,
        booking.startTime,
        booking.endTime,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      return matchesPayment && matchesSearch;
    });
  }, [bookings, search, paymentFilter]);

  // ========================================
  // Reset filters
  // ========================================

  const clearFilters = () => {
    setSearch("");
    setPaymentFilter("all");
  };

  // ========================================
  // Statistics card data
  // ========================================

  const statCards = [
    {
      title: "Total Paid Revenue",
      value: formatCurrency(stats.totalPaidRevenue),
      description: "Paid bookings excluding cancellations",
      icon: Wallet,
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Paid Bookings",
      value: stats.paidCount,
      description: "Bookings marked as paid",
      icon: CheckCircle2,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      title: "Confirmed Bookings",
      value: stats.confirmedCount,
      description: "Currently confirmed reservations",
      icon: CalendarDays,
      iconStyle: "bg-violet-50 text-violet-600",
    },
    {
      title: "Unpaid Confirmed Value",
      value: formatCurrency(stats.unpaidConfirmedValue),
      description: "Confirmed bookings not marked paid",
      icon: Clock3,
      iconStyle: "bg-amber-50 text-amber-600",
    },
  ];

  // ========================================
  // Initial loading state
  // ========================================

  if (loading && bookings.length === 0) {
    return <RevenueLoader />;
  }

  // ========================================
  // Full error state
  // ========================================

  if (error && bookings.length === 0) {
    return (
      <ErrorState
        message={error}
        onRetry={handleRefresh}
        loading={loading}
      />
    );
  }

  // ========================================
  // Main render
  // ========================================

  return (
    <section className="space-y-7 sm:space-y-8">

      {/* ---------------------------------- */}
      {/* Page heading */}
      {/* ---------------------------------- */}

      <Reveal>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
                Owner Dashboard
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Revenue Overview
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Track paid bookings, outstanding payments and
              the financial activity of your turfs.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>
      </Reveal>

      {/* ---------------------------------- */}
      {/* Partial API error */}
      {/* ---------------------------------- */}

      {error && bookings.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-sm leading-6 text-amber-800">
              {error}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="shrink-0 text-left text-sm font-semibold text-amber-700 transition hover:underline disabled:opacity-50"
          >
            Try again
          </button>
        </div>
      )}

      {/* ---------------------------------- */}
      {/* Statistics */}
      {/* ---------------------------------- */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card, index) => (
          <StatCard
            key={card.title}
            {...card}
            delay={index * 0.05}
          />
        ))}
      </div>

      {/* ---------------------------------- */}
      {/* Revenue summary */}
      {/* ---------------------------------- */}

      <Reveal>
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <TrendingUp size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Revenue Summary
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Financial overview based on booking records.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">

            {/* Paid revenue */}

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                <Wallet size={17} />
                Total Paid Revenue
              </div>

              <p className="mt-3 break-words text-2xl font-bold tracking-tight text-emerald-800 sm:text-3xl">
                {formatCurrency(stats.totalPaidRevenue)}
              </p>

              <p className="mt-2 text-xs leading-5 text-emerald-700/70">
                Amount from bookings marked as paid,
                excluding cancelled bookings.
              </p>
            </div>

            {/* Confirmed booking value */}

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <CalendarCheck size={17} />
                Confirmed Booking Value
              </div>

              <p className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {formatCurrency(stats.confirmedBookingValue)}
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Total value of all currently confirmed bookings.
              </p>
            </div>
          </div>

          {/* Additional summary */}

          <div className="grid grid-cols-2 divide-x divide-slate-100 border-t border-slate-100 sm:grid-cols-3">

            <div className="p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-400">
                Unpaid Confirmed
              </p>

              <p className="mt-1 break-words text-lg font-bold text-amber-600">
                {formatCurrency(stats.unpaidConfirmedValue)}
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-400">
                Cancelled Bookings
              </p>

              <p className="mt-1 text-lg font-bold text-red-600">
                {stats.cancelledCount}
              </p>
            </div>

            <div className="col-span-2 border-t border-slate-100 p-4 sm:col-span-1 sm:border-l sm:border-t-0 sm:p-5">
              <p className="text-xs font-medium text-slate-400">
                Total Bookings
              </p>

              <p className="mt-1 text-lg font-bold text-slate-900">
                {stats.totalBookings}
              </p>
            </div>
          </div>
        </article>
      </Reveal>

      {/* ---------------------------------- */}
      {/* Payment history */}
      {/* ---------------------------------- */}

      <Reveal>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          {/* Heading */}

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Receipt size={20} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Payment History
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review payment records for your turf bookings.
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {filteredBookings.length} records
            </span>
          </div>

          {/* Search and filter */}

          <div className="mt-6 flex flex-col gap-3 lg:flex-row">

            <div className="relative min-w-0 flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search turf, customer or booking ID..."
                aria-label="Search payment records"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div className="relative lg:w-52 lg:shrink-0">
              <select
                value={paymentFilter}
                onChange={(event) =>
                  setPaymentFilter(event.target.value)
                }
                aria-label="Filter by payment status"
                className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              >
                {PAYMENT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>

              <Filter
                size={16}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* Result information */}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Showing{" "}
              <span className="font-semibold text-slate-600">
                {filteredBookings.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-600">
                {bookings.length}
              </span>{" "}
              records
            </p>

            {(search || paymentFilter !== "all") && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-emerald-600 transition hover:text-emerald-700"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Payment records */}

          <div className="mt-3">
            {filteredBookings.length === 0 ? (
              <EmptyState
                hasBookings={bookings.length > 0}
                onClear={clearFilters}
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredBookings.map((booking, index) => (
                  <PaymentItem
                    key={
                      booking._id ||
                      `${booking.turfId}-${booking.date}-${booking.startTime}-${index}`
                    }
                    booking={booking}
                    index={index}
                  />
                ))}
              </div>
            )}
          </div>
        </article>
      </Reveal>

      {/* ---------------------------------- */}
      {/* Information note */}
      {/* ---------------------------------- */}

      <Reveal>
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600">
            <CheckCircle2 size={19} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Keep your payment records accurate
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Revenue figures are calculated from booking payment
              statuses returned by your backend. Actual collected
              earnings require verified payment records.
            </p>
          </div>
        </div>
      </Reveal>

    </section>
  );
};

export default OwnerRevenue;
