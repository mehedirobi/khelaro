import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  Wallet,
  Trophy,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CheckCircle2,
  RefreshCw,
  CircleAlert,
  Sparkles,
  CalendarCheck2,
  TrendingUp,
  Home,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { AuthContext } from "../contexts/AuthProvider";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const STATUS_STYLES = {
  confirmed: "bg-green-50 text-green-700 ring-green-600/10",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/10",
  cancelled: "bg-red-50 text-red-700 ring-red-600/10",
  completed: "bg-blue-50 text-blue-700 ring-blue-600/10",
};

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-green-600 focus-visible:ring-offset-2";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const formatPrice = (price) => {
  const amount = Number(price);

  return `৳${(Number.isFinite(amount) ? amount : 0).toLocaleString(
    "en-BD"
  )}`;
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return String(status)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getBookingId = (booking, index) =>
  booking._id || booking.id || `booking-${index}`;

const getBookingName = (booking) =>
  booking.turfName || booking.name || "Turf Booking";

const getBookingLocation = (booking) =>
  booking.turfLocation ||
  booking.location ||
  "Location unavailable";

// --------------------------------------------------
// Animation Variants
// --------------------------------------------------

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

// --------------------------------------------------
// Section Heading
// --------------------------------------------------

function SectionHeading({
  title,
  description,
  action,
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}

// --------------------------------------------------
// Statistics Card
// --------------------------------------------------

function StatCard({ stat, loading, reduceMotion }) {
  const Icon = stat.icon;

  return (
    <motion.article
      variants={itemVariants}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -4,
              transition: { duration: 0.2 },
            }
      }
      className="
        group relative overflow-hidden
        rounded-2xl border border-slate-200/80
        bg-white p-5
        transition-colors duration-200
        hover:border-slate-300
        hover:shadow-[0_10px_30px_rgba(15,23,42,0.05)]
        sm:p-5
      "
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-slate-500 sm:text-[13px]">
            {stat.title}
          </p>

          <h3 className="mt-4 truncate text-[26px] font-bold tracking-[-0.04em] text-slate-900 sm:text-[29px]">
            {loading ? (
              <span className="inline-block h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
            ) : (
              stat.value
            )}
          </h3>

          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 sm:text-xs">
            {stat.description}
          </p>
        </div>

        <div
          className={`
            flex h-11 w-11 shrink-0
            items-center justify-center rounded-xl
            transition-transform duration-300
            group-hover:scale-105
            ${stat.iconStyle}
          `}
        >
          <Icon size={20} strokeWidth={2} aria-hidden="true" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="
          absolute -bottom-8 -right-8
          h-20 w-20 rounded-full
          bg-slate-50/80 opacity-0 blur-2xl
          transition-opacity duration-300
          group-hover:opacity-100
        "
      />
    </motion.article>
  );
}

// --------------------------------------------------
// Loading Skeleton
// --------------------------------------------------

function BookingSkeleton() {
  return (
    <div className="animate-pulse divide-y divide-slate-100">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <div className="min-w-0 flex-1">
            <div className="h-4 w-36 rounded bg-slate-200" />

            <div className="mt-4 flex flex-wrap gap-3">
              <div className="h-3 w-28 rounded bg-slate-100" />
              <div className="h-3 w-24 rounded bg-slate-100" />
              <div className="h-3 w-20 rounded bg-slate-100" />
            </div>

            <div className="mt-4 h-3 w-28 rounded bg-slate-100" />
          </div>

          <div className="flex justify-between border-t border-slate-100 pt-3 sm:block sm:border-0 sm:pt-0">
            <div className="h-3 w-12 rounded bg-slate-100" />
            <div className="mt-2 h-5 w-16 rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

// --------------------------------------------------
// Booking Status
// --------------------------------------------------

function BookingStatus({ status }) {
  const normalizedStatus = String(status || "").toLowerCase();

  return (
    <span
      className={`
        inline-flex shrink-0 items-center
        rounded-full px-2.5 py-1
        text-[10px] font-bold
        ring-1 ring-inset
        ${
          STATUS_STYLES[normalizedStatus] ||
          "bg-slate-50 text-slate-600 ring-slate-500/10"
        }
      `}
    >
      {formatStatus(status)}
    </span>
  );
}

// --------------------------------------------------
// Booking Item
// --------------------------------------------------

function BookingItem({ booking, index, reduceMotion }) {
  const paymentStatus = String(
    booking.paymentStatus || ""
  ).toLowerCase();

  const price = Number(booking.price);

  const bookingId = getBookingId(booking, index);

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 10,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
        delay: reduceMotion ? 0 : index * 0.06,
      }}
      className="
        px-5 py-5
        transition-colors duration-200
        hover:bg-slate-50/70
        sm:px-6
      "
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Booking information */}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="max-w-full truncate text-sm font-bold text-slate-900 sm:text-[15px]">
              {getBookingName(booking)}
            </h3>

            <BookingStatus status={booking.status} />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2.5 text-[11px] text-slate-500 sm:text-xs">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin
                size={14}
                className="shrink-0 text-slate-400"
                aria-hidden="true"
              />

              <span className="max-w-[170px] truncate">
                {getBookingLocation(booking)}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <CalendarDays
                size={14}
                className="shrink-0 text-slate-400"
                aria-hidden="true"
              />

              {formatDate(booking.date)}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock3
                size={14}
                className="shrink-0 text-slate-400"
                aria-hidden="true"
              />

              {booking.startTime || "--:--"} –{" "}
              {booking.endTime || "--:--"}
            </span>
          </div>

          <div className="mt-3">
            <span
              className={`
                inline-flex items-center gap-1.5
                text-[11px] font-semibold
                ${
                  paymentStatus === "paid"
                    ? "text-green-700"
                    : "text-slate-500"
                }
              `}
            >
              <CheckCircle2 size={13} aria-hidden="true" />

              {paymentStatus === "paid"
                ? "Payment completed"
                : "Payment pending"}
            </span>
          </div>
        </div>

        {/* Price */}

        <div
          className="
            flex shrink-0 items-center justify-between
            border-t border-slate-100 pt-3
            sm:block sm:border-0 sm:pt-0 sm:text-right
          "
        >
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Amount
            </p>

            <p className="mt-1 text-base font-bold tracking-tight text-slate-900">
              {formatPrice(price)}
            </p>
          </div>

          <p className="text-[10px] font-medium text-slate-400 sm:mt-2">
            {booking._id || booking.id
              ? `#${String(
                  booking._id || booking.id
                )
                  .slice(-6)
                  .toUpperCase()}`
              : "Booking"}
          </p>
        </div>
      </div>

      <div className="sr-only">
        Booking {bookingId}
      </div>
    </motion.article>
  );
}

// --------------------------------------------------
// Empty State
// --------------------------------------------------

function EmptyBookings() {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center px-5 py-12 text-center">
      <div
        className="
          flex h-16 w-16 items-center justify-center
          rounded-2xl border border-green-100
          bg-green-50 text-green-700
        "
      >
        <CalendarDays size={27} strokeWidth={1.8} />
      </div>

      <h3 className="mt-5 text-base font-bold text-slate-900">
        No bookings yet
      </h3>

      <p className="mt-2 max-w-xs text-xs leading-6 text-slate-500 sm:text-sm">
        Your reservations will appear here once you book
        your first turf. Find a venue and plan your next game.
      </p>

      <Link
        to="/turfs"
        className={`
          mt-5 inline-flex items-center gap-2
          rounded-xl bg-green-700 px-5 py-3
          text-xs font-bold text-white
          shadow-sm transition-all duration-200
          hover:bg-green-800 hover:shadow-md
          ${focusClass}
        `}
      >
        Explore Turfs
        <ArrowRight size={15} />
      </Link>
    </div>
  );
}

// --------------------------------------------------
// Error State
// --------------------------------------------------

function BookingError({ error, onRetry }) {
  return (
    <div
      role="alert"
      className="
        flex min-h-[300px] flex-col
        items-center justify-center
        px-5 py-12 text-center
      "
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <CircleAlert size={22} />
      </div>

      <h3 className="mt-4 text-sm font-bold text-slate-900">
        Unable to load bookings
      </h3>

      <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
        {error}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className={`
          mt-5 inline-flex items-center gap-2
          rounded-xl bg-green-700 px-4 py-2.5
          text-xs font-bold text-white
          transition-colors hover:bg-green-800
          ${focusClass}
        `}
      >
        <RefreshCw size={14} aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}

// --------------------------------------------------
// Promotional Card
// --------------------------------------------------

function ExploreTurfsCard() {
  return (
    <motion.section
      variants={itemVariants}
      className="
        relative overflow-hidden
        rounded-2xl border border-green-100
        bg-gradient-to-br from-green-50 via-white to-white
        p-5 sm:p-6
      "
    >
      <div
        aria-hidden="true"
        className="
          absolute -right-12 -top-12
          h-40 w-40 rounded-full
          bg-green-100/70 blur-3xl
        "
      />

      <div className="relative">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-green-100 bg-white text-green-700 shadow-sm">
          <Trophy size={21} />
        </div>

        <p className="mt-5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-green-700">
          <Sparkles size={13} />
          Make your next move
        </p>

        <h2 className="mt-2 text-xl font-bold leading-snug tracking-tight text-slate-900">
          Ready for your next game?
        </h2>

        <p className="mt-2 text-xs leading-6 text-slate-500">
          Discover quality sports venues and reserve your
          preferred playing slot.
        </p>

        <Link
          to="/turfs"
          className={`
            mt-5 inline-flex w-full items-center
            justify-center gap-2 rounded-xl
            bg-green-700 px-4 py-3
            text-xs font-bold text-white
            shadow-sm transition-all duration-200
            hover:bg-green-800 hover:shadow-md
            ${focusClass}
          `}
        >
          Explore Turfs
          <ArrowRight size={15} />
        </Link>
      </div>
    </motion.section>
  );
}

// --------------------------------------------------
// Booking Tip Card
// --------------------------------------------------

function BookingTipCard() {
  return (
    <motion.section
      variants={itemVariants}
      className="
        rounded-2xl border border-slate-200/80
        bg-white p-5 sm:p-6
      "
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Clock3 size={20} />
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Booking Tip
          </h3>

          <p className="mt-0.5 text-[11px] text-slate-400">
            Play smarter, plan ahead.
          </p>
        </div>
      </div>

      <p className="mt-4 text-xs leading-6 text-slate-500">
        Weekend and evening slots can fill up quickly.
        Book early to secure your preferred turf and
        playing time.
      </p>

      <Link
        to="/dashboard/bookings"
        className={`
          mt-4 inline-flex items-center gap-1.5
          text-xs font-bold text-green-700
          transition-all duration-200
          hover:gap-2.5 hover:text-green-800
          ${focusClass}
        `}
      >
        Manage bookings
        <ArrowRight size={14} />
      </Link>
    </motion.section>
  );
}

// --------------------------------------------------
// Main Dashboard Overview
// --------------------------------------------------

const DashboardOverview = () => {
  const { currentUser } = useContext(AuthContext);
  const reduceMotion = useReducedMotion();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const userEmail =
    currentUser?.email?.trim().toLowerCase() || "";

  // ------------------------------------------------
  // Fetch Bookings
  // ------------------------------------------------

  useEffect(() => {
    const controller = new AbortController();

    const fetchBookings = async () => {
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
            data?.message || "Unable to load your bookings."
          );
        }

        const userBookings = Array.isArray(data?.bookings)
          ? data.bookings
          : Array.isArray(data)
            ? data
            : [];

        if (!controller.signal.aborted) {
          setBookings(userBookings);
        }
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Dashboard booking error:", err);

        if (!controller.signal.aborted) {
          setError(
            err.message || "Something went wrong. Please try again."
          );
          setBookings([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => controller.abort();
  }, [userEmail, retryKey]);

  // ------------------------------------------------
  // Retry
  // ------------------------------------------------

  const handleRetry = () => {
    setRetryKey((previous) => previous + 1);
  };

  // ------------------------------------------------
  // Dashboard Statistics
  // ------------------------------------------------

  const stats = useMemo(() => {
    const upcoming = bookings.filter((booking) =>
      ["pending", "confirmed"].includes(
        String(booking.status || "").toLowerCase()
      )
    );

    const completed = bookings.filter(
      (booking) =>
        String(booking.status || "").toLowerCase() === "completed"
    );

    const totalSpent = bookings.reduce((total, booking) => {
      if (
        String(booking.paymentStatus || "").toLowerCase() !== "paid"
      ) {
        return total;
      }

      const price = Number(booking.price);

      return total + (Number.isFinite(price) ? price : 0);
    }, 0);

    return [
      {
        title: "Total Bookings",
        value: bookings.length.toLocaleString("en-BD"),
        description: "All your reservations",
        icon: CalendarDays,
        iconStyle: "bg-green-50 text-green-700",
      },
      {
        title: "Upcoming Games",
        value: upcoming.length.toLocaleString("en-BD"),
        description: "Pending & confirmed",
        icon: Clock3,
        iconStyle: "bg-blue-50 text-blue-700",
      },
      {
        title: "Completed Games",
        value: completed.length.toLocaleString("en-BD"),
        description: "Successfully played",
        icon: Trophy,
        iconStyle: "bg-amber-50 text-amber-600",
      },
      {
        title: "Total Spent",
        value: formatPrice(totalSpent),
        description: "Successfully paid",
        icon: Wallet,
        iconStyle: "bg-purple-50 text-purple-700",
      },
    ];
  }, [bookings]);

  // ------------------------------------------------
  // Recent Bookings
  // ------------------------------------------------

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => {
        const dateA = new Date(
          a.createdAt || a.date
        ).getTime();

        const dateB = new Date(
          b.createdAt || b.date
        ).getTime();

        return (
          (Number.isFinite(dateB) ? dateB : 0) -
          (Number.isFinite(dateA) ? dateA : 0)
        );
      })
      .slice(0, 4);
  }, [bookings]);

  // ------------------------------------------------
  // User Information
  // ------------------------------------------------

  const userName =
    currentUser?.displayName?.trim() ||
    currentUser?.name?.trim() ||
    currentUser?.email?.split("@")[0] ||
    "there";

  const firstName = userName.split(/\s+/)[0];

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // ------------------------------------------------
  // Animation Settings
  // ------------------------------------------------

  const pageAnimation = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: {
          duration: 0.4,
          ease: [0.22, 1, 0.36, 1],
        },
      };

  // ------------------------------------------------
  // Render
  // ------------------------------------------------

  return (
    <motion.main
      {...pageAnimation}
      className="
        mx-auto w-full max-w-[1500px]
        space-y-7 pb-8
        sm:space-y-8
      "
    >
      {/* ==========================================
          PAGE HEADER
      ========================================== */}

      <header
        className="
          flex flex-col gap-5
          border-b border-slate-200/70
          pb-6
          sm:flex-row sm:items-center
          sm:justify-between
        "
      >
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-green-800">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              User Dashboard
            </span>

            <span className="text-[11px] font-medium text-slate-400">
              {today}
            </span>
          </div>

          <h1 className="text-[25px] font-bold leading-tight tracking-[-0.04em] text-slate-900 sm:text-3xl lg:text-[34px]">
            Welcome back,{" "}
            <span className="text-green-700">
              {firstName}
            </span>
            !
          </h1>

          <p className="mt-2 max-w-xl text-xs leading-6 text-slate-500 sm:text-sm">
            Manage your bookings, track your games and
            plan your next sporting experience.
          </p>
        </div>

        {/* Back to Home */}

        <Link
          to="/"
          className={`
            group inline-flex h-11 shrink-0
            items-center justify-center gap-2
            self-start rounded-xl
            border border-slate-200 bg-white
            px-4 text-xs font-bold text-slate-700
            shadow-sm transition-all duration-200
            hover:border-green-200 hover:bg-green-50
            hover:text-green-800 hover:shadow-md
            sm:self-center
            ${focusClass}
          `}
        >
          <Home
            size={16}
            className="transition-transform duration-200 group-hover:-translate-x-0.5"
          />

          Back to Home

          <ArrowUpRight
            size={15}
            className="text-slate-400 transition-colors group-hover:text-green-700"
          />
        </Link>
      </header>

      {/* ==========================================
          STATISTICS
      ========================================== */}

      <section aria-label="Booking statistics">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              Your Activity
            </h2>

            <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
              An overview of your booking activity.
            </p>
          </div>

          <div className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-400 sm:flex">
            <TrendingUp size={14} />
            Booking overview
          </div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="
            grid grid-cols-1 gap-4
            sm:grid-cols-2
            xl:grid-cols-4
          "
        >
          {stats.map((stat) => (
            <StatCard
              key={stat.title}
              stat={stat}
              loading={loading}
              reduceMotion={reduceMotion}
            />
          ))}
        </motion.div>
      </section>

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <section
        className="
          grid items-start gap-6
          xl:grid-cols-[minmax(0,1fr)_300px]
          2xl:grid-cols-[minmax(0,1fr)_320px]
        "
      >
        {/* Recent Bookings */}

        <motion.section
          variants={itemVariants}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          className="
            min-w-0 overflow-hidden
            rounded-2xl border border-slate-200/80
            bg-white
            shadow-[0_2px_12px_rgba(15,23,42,0.02)]
          "
        >
          <div
            className="
              flex flex-col gap-3
              border-b border-slate-100
              px-5 py-5
              sm:flex-row sm:items-center
              sm:justify-between sm:px-6
            "
          >
            <SectionHeading
              title="Recent Bookings"
              description="A quick look at your latest reservations."
              action={
                <Link
                  to="/dashboard/bookings"
                  className={`
                    inline-flex shrink-0 items-center gap-1.5
                    text-xs font-bold text-green-700
                    transition-all duration-200
                    hover:gap-2.5 hover:text-green-800
                    ${focusClass}
                  `}
                >
                  View all
                  <ArrowRight size={15} />
                </Link>
              }
            />
          </div>

          {loading ? (
            <BookingSkeleton />
          ) : error ? (
            <BookingError
              error={error}
              onRetry={handleRetry}
            />
          ) : recentBookings.length === 0 ? (
            <EmptyBookings />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentBookings.map((booking, index) => (
                <BookingItem
                  key={getBookingId(booking, index)}
                  booking={booking}
                  index={index}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>
          )}

          {!loading &&
            !error &&
            recentBookings.length > 0 && (
              <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3.5 sm:px-6">
                <Link
                  to="/dashboard/bookings"
                  className={`
                    inline-flex items-center gap-1.5
                    text-[11px] font-bold text-slate-500
                    transition-colors hover:text-green-700
                    ${focusClass}
                  `}
                >
                  Manage all bookings
                  <ArrowRight size={13} />
                </Link>
              </div>
            )}
        </motion.section>

        {/* Right Sidebar */}

        <motion.aside
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1"
        >
          <ExploreTurfsCard />

          <BookingTipCard />
        </motion.aside>
      </section>
    </motion.main>
  );
};

export default DashboardOverview;