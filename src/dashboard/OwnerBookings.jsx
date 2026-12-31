
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  AlertCircle,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  UserRound,
  Wallet,
  XCircle,
  CalendarClock,
  ArrowUpRight,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthContext from "../contexts/AuthContext";
import { auth } from "../firebase/firebase.config";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const STATUS_OPTIONS = [
  { value: "all", label: "All Bookings" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/15",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  completed: "bg-blue-50 text-blue-700 ring-blue-600/15",
  cancelled: "bg-red-50 text-red-700 ring-red-600/15",
};

const normalizeStatus = (status) =>
  String(status || "unknown")
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ");

const formatStatus = (status) =>
  String(status || "Unknown")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatCurrency = (amount) => {
  const value = Number(amount);

  return `৳${(
    Number.isFinite(value) && value >= 0 ? value : 0
  ).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
};

const getBookingAmount = (booking) => {
  const value = Number(
    booking.price ??
      booking.totalPrice ??
      booking.amount ??
      0
  );

  return Number.isFinite(value) && value >= 0 ? value : 0;
};

const formatDate = (value) => {
  if (!value) return "Date not available";

  const raw = String(value);

  // Avoid timezone shifting for YYYY-MM-DD values.
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split("-").map(Number);

    return new Intl.DateTimeFormat("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(year, month - 1, day));
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const getErrorMessage = async (response) => {
  try {
    const data = await response.json();

    return (
      data?.message ||
      data?.error ||
      "Request failed. Please try again."
    );
  } catch {
    return "Request failed. Please try again.";
  }
};

/* ----------------------------------
   Animation
---------------------------------- */

const Reveal = ({
  children,
  className = "",
  delay = 0,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        reducedMotion
          ? false
          : {
              opacity: 0,
              y: -20,
            }
      }
      whileInView={reducedMotion ? undefined : {
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.08,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.5,
        delay: reducedMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* ----------------------------------
   Status badge
---------------------------------- */

const StatusBadge = ({ status }) => {
  const normalized = normalizeStatus(status);

  const style =
    STATUS_STYLES[normalized] ||
    "bg-slate-100 text-slate-600 ring-slate-500/10";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {formatStatus(status)}
    </span>
  );
};

/* ----------------------------------
   Booking information
---------------------------------- */

const BookingInfo = ({
  icon: Icon,
  label,
  value,
  href,
}) => {
  const content = (
    <>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 break-words text-sm font-semibold text-slate-700">
          {value || "Not available"}
        </p>
      </div>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className="flex min-w-0 items-center gap-2.5 rounded-xl transition hover:opacity-75"
      >
        {content}
      </a>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      {content}
    </div>
  );
};

/* ----------------------------------
   Summary card
---------------------------------- */

const SummaryCard = ({
  label,
  value,
  description,
  icon: Icon,
  iconStyle,
  delay,
}) => (
  <Reveal delay={delay} className="h-full">
    <div className="group h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-slate-200/50 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${iconStyle}`}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  </Reveal>
);

/* ----------------------------------
   Loading state
---------------------------------- */

const BookingLoader = () => (
  <div
    className="flex min-h-[360px] flex-col items-center justify-center px-4"
    role="status"
    aria-live="polite"
  >
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
      <Loader2
        size={26}
        className="animate-spin text-emerald-600"
      />
    </div>

    <h2 className="mt-5 text-lg font-bold text-slate-900">
      Loading bookings
    </h2>

    <p className="mt-2 text-sm text-slate-500">
      Please wait while we retrieve your booking information.
    </p>
  </div>
);

/* ----------------------------------
   Empty state
---------------------------------- */

const EmptyState = ({
  hasBookings,
  onClear,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
      {hasBookings ? (
        <Search size={27} />
      ) : (
        <CalendarDays size={27} />
      )}
    </div>

    <h2 className="mt-5 text-lg font-bold text-slate-900">
      {hasBookings
        ? "No matching bookings"
        : "No bookings yet"}
    </h2>

    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
      {hasBookings
        ? "No bookings match your current search. Try another keyword or change the status filter."
        : "When customers book one of your turfs, their booking information will appear here."}
    </p>

    {hasBookings && (
      <button
        type="button"
        onClick={onClear}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
      >
        <XCircle size={15} />
        Clear filters
      </button>
    )}
  </div>
);

/* ----------------------------------
   Booking card
---------------------------------- */

const BookingCard = ({
  booking,
  index,
  updatingId,
  onUpdateStatus,
}) => {
  const status = normalizeStatus(booking.status);
  const isUpdating = updatingId === booking._id;

  const amount = getBookingAmount(booking);

  const customerName =
    booking.userName ||
    booking.userEmail ||
    "Customer";

  return (
    <Reveal delay={Math.min(index * 0.035, 0.14)}>
      <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-slate-200/40">
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            {/* Booking details */}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="break-words text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {booking.turfName || "Turf Booking"}
                </h3>

                <StatusBadge status={status} />
              </div>

              {booking.turfLocation && (
                <div className="mt-2 flex items-start gap-2 text-sm text-slate-500">
                  <MapPin
                    size={15}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />

                  <span className="break-words">
                    {booking.turfLocation}
                  </span>
                </div>
              )}

              <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:max-w-3xl">
                <BookingInfo
                  icon={CalendarDays}
                  label="Booking Date"
                  value={formatDate(booking.date)}
                />

                <BookingInfo
                  icon={Clock3}
                  label="Time Slot"
                  value={`${
                    booking.startTime || "--:--"
                  } - ${booking.endTime || "--:--"}`}
                />

                <BookingInfo
                  icon={UserRound}
                  label="Customer"
                  value={customerName}
                />

                {booking.userPhone && (
                  <BookingInfo
                    icon={Phone}
                    label="Phone Number"
                    value={booking.userPhone}
                    href={`tel:${booking.userPhone}`}
                  />
                )}
              </div>

              {booking.userEmail && (
                <p className="mt-5 break-all border-t border-slate-100 pt-4 text-xs text-slate-400">
                  Customer email:{" "}
                  <span className="font-medium text-slate-500">
                    {booking.userEmail}
                  </span>
                </p>
              )}

              {booking._id && (
                <p className="mt-2 break-all text-xs text-slate-400">
                  Booking ID:{" "}
                  <span className="font-medium text-slate-500">
                    {booking._id}
                  </span>
                </p>
              )}
            </div>

            {/* Amount and actions */}

            <div className="flex flex-row items-center justify-between gap-4 border-t border-slate-100 pt-5 xl:min-w-[195px] xl:flex-col xl:items-end xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
              <div className="xl:text-right">
                <p className="text-xs font-medium text-slate-400">
                  Booking Amount
                </p>

                <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  {formatCurrency(amount)}
                </p>
              </div>

              {status === "pending" && (
                <div className="flex flex-wrap gap-2 xl:justify-end">
                  <button
                    type="button"
                    disabled={Boolean(updatingId)}
                    onClick={() =>
                      onUpdateStatus(booking, "confirmed")
                    }
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <Loader2
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}

                    Confirm
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(updatingId)}
                    onClick={() =>
                      onUpdateStatus(booking, "cancelled")
                    }
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-600 transition-all duration-200 hover:bg-red-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <Loader2
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <XCircle size={15} />
                    )}

                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status indicator */}

        {status === "pending" && (
          <div className="h-1 w-full bg-amber-100">
            <div className="h-full w-1/3 rounded-r-full bg-amber-400" />
          </div>
        )}

        {status === "confirmed" && (
          <div className="h-1 w-full bg-emerald-100">
            <div className="h-full w-1/3 rounded-r-full bg-emerald-500" />
          </div>
        )}
      </article>
    </Reveal>
  );
};

/* ==================================
   Main component
================================== */

const OwnerBookings = () => {
  const { currentUser } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);
  const userEmail = currentUser?.email;

  /* ----------------------------------
     Fetch owner bookings
  ---------------------------------- */

  const fetchBookings = useCallback(
    async (signal) => {
      if (!userEmail) {
        setBookings([]);
        setLoadError("Please sign in to view your bookings.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError("");

      try {
        const token = await auth.currentUser?.getIdToken();

        if (!token) {
          throw new Error(
            "Please sign in to view your bookings."
          );
        }

        const headers = {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        };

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

        const turfs = turfData?.turfs;

        if (!Array.isArray(turfs)) {
          throw new Error(
            "The server returned an invalid turf list."
          );
        }

        if (signal?.aborted) return;

        if (turfs.length === 0) {
          setBookings([]);
          return;
        }

        const validTurfs = turfs.filter(
          (turf) => turf?._id
        );

        if (validTurfs.length === 0) {
          setBookings([]);
          return;
        }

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
                `Failed to load bookings for ${
                  turf.name || "a turf"
                }.`
              );
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
              throw new Error(
                "Invalid booking data returned by the server."
              );
            }

            return data.map((booking) => ({
              ...booking,
              turfName:
                booking.turfName ||
                turf.name ||
                "Turf Booking",
              turfLocation:
                booking.turfLocation ||
                turf.location ||
                "",
              turfId: booking.turfId || turf._id,
            }));
          })
        );

        if (signal?.aborted) return;

        const allBookings = [];
        let failedRequests = 0;
        let successfulRequests = 0;

        results.forEach((result) => {
          if (result.status === "fulfilled") {
            successfulRequests += 1;
            allBookings.push(...result.value);
          } else {
            if (result.reason?.name === "AbortError") return;

            failedRequests += 1;

            console.error(
              "Turf booking request failed:",
              result.reason
            );
          }
        });

        if (
          successfulRequests === 0 &&
          failedRequests > 0
        ) {
          throw new Error(
            "Unable to load bookings for your turfs. Please try again."
          );
        }

        // Deduplicate booking records.

        const uniqueBookings = [
          ...new Map(
            allBookings
              .filter((booking) => booking?._id)
              .map((booking) => [
                booking._id,
                booking,
              ])
          ).values(),
        ];

        // Sort newest first.

        uniqueBookings.sort((a, b) => {
          const dateA = new Date(
            a.createdAt || a.date || 0
          ).getTime();

          const dateB = new Date(
            b.createdAt || b.date || 0
          ).getTime();

          return (
            (Number.isFinite(dateB) ? dateB : 0) -
            (Number.isFinite(dateA) ? dateA : 0)
          );
        });

        setBookings(uniqueBookings);

        if (failedRequests > 0) {
          const message = `Some bookings could not be loaded (${failedRequests} request${
            failedRequests === 1 ? "" : "s"
          } failed).`;

          setLoadError(message);
          toast.error(message);
        }
      } catch (error) {
        if (
          error?.name === "AbortError" ||
          signal?.aborted
        ) {
          return;
        }

        console.error("Owner bookings error:", error);

        setLoadError(
          error.message || "Failed to load bookings."
        );

        toast.error(
          error.message || "Failed to load bookings."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [userEmail]
  );

  useEffect(() => {
    const controller = new AbortController();

    // The effect intentionally starts the data request and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBookings(controller.signal);

    return () => controller.abort();
  }, [fetchBookings, refreshKey]);

  /* ----------------------------------
     Refresh
  ---------------------------------- */

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  /* ----------------------------------
     Update booking status
  ---------------------------------- */

  const updateBookingStatus = async (
    booking,
    status
  ) => {
    if (
      !booking?._id ||
      updatingId ||
      !["confirmed", "cancelled"].includes(status)
    ) {
      return;
    }

    if (
      status === "cancelled" &&
      !window.confirm(
        "Are you sure you want to cancel this booking?"
      )
    ) {
      return;
    }

    try {
      setUpdatingId(booking._id);

      const token = await auth.currentUser?.getIdToken();

      if (!token) {
        throw new Error(
          "Please sign in to update this booking."
        );
      }

      const response = await fetch(
        `${API_URL}/bookings/${encodeURIComponent(
          booking._id
        )}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response)
        );
      }

      setBookings((previous) =>
        previous.map((item) =>
          item._id === booking._id
            ? { ...item, status }
            : item
        )
      );

      toast.success(
        status === "confirmed"
          ? "Booking confirmed successfully."
          : "Booking cancelled successfully."
      );
    } catch (error) {
      console.error("Update booking error:", error);

      toast.error(
        error.message || "Failed to update booking."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  /* ----------------------------------
     Summary
  ---------------------------------- */

  const summary = useMemo(() => {
    const pending = bookings.filter(
      (booking) =>
        normalizeStatus(booking.status) === "pending"
    ).length;

    const confirmed = bookings.filter(
      (booking) =>
        normalizeStatus(booking.status) === "confirmed"
    ).length;

    const revenue = bookings
      .filter(
        (booking) =>
          normalizeStatus(booking.status) === "confirmed"
      )
      .reduce(
        (total, booking) =>
          total + getBookingAmount(booking),
        0
      );

    return {
      total: bookings.length,
      pending,
      confirmed,
      revenue,
    };
  }, [bookings]);

  /* ----------------------------------
     Search and filter
  ---------------------------------- */

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const status = normalizeStatus(booking.status);

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter;

      const searchableText = [
        booking.turfName,
        booking.turfLocation,
        booking.userName,
        booking.userEmail,
        booking.userPhone,
        booking.date,
        booking.startTime,
        booking.endTime,
        booking._id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        (!query || searchableText.includes(query))
      );
    });
  }, [bookings, search, statusFilter]);

  /* ----------------------------------
     Summary cards
  ---------------------------------- */

  const summaryCards = [
    {
      label: "Total Bookings",
      value: summary.total,
      icon: CalendarDays,
      iconStyle: "bg-blue-50 text-blue-600",
      description: "All booking requests",
    },
    {
      label: "Pending Requests",
      value: summary.pending,
      icon: CalendarClock,
      iconStyle: "bg-amber-50 text-amber-600",
      description: "Waiting for your response",
    },
    {
      label: "Confirmed Bookings",
      value: summary.confirmed,
      icon: CalendarCheck,
      iconStyle: "bg-emerald-50 text-emerald-600",
      description: "Successfully confirmed",
    },
    {
      label: "Confirmed Booking Value",
      value: formatCurrency(summary.revenue),
      icon: Wallet,
      iconStyle: "bg-violet-50 text-violet-600",
      description: "Value of confirmed bookings",
    },
  ];

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  /* ----------------------------------
     Initial loading
  ---------------------------------- */

  if (loading && bookings.length === 0) {
    return <BookingLoader />;
  }

  /* ----------------------------------
     Full error state
  ---------------------------------- */

  if (loadError && bookings.length === 0) {
    return (
      <div className="flex min-h-[360px] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertCircle size={27} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Unable to load bookings
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {loadError}
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  /* ==================================
     Render
  ================================== */

  return (
    <section className="space-y-7 pb-8 sm:space-y-8">
      {/* Page Header */}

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
              Manage Bookings
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Review customer reservations, manage booking
              requests, and monitor your turf activity.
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

      {/* Partial loading error */}

      {loadError && bookings.length > 0 && (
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
              {loadError}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="shrink-0 text-left text-sm font-semibold text-amber-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Summary Cards */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card, index) => (
          <SummaryCard
            key={card.label}
            {...card}
            delay={index * 0.05}
          />
        ))}
      </div>

      {/* Search and Filters */}

      <Reveal>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Filter
              size={17}
              className="text-emerald-600"
            />

            <h2 className="text-sm font-bold text-slate-900">
              Find Bookings
            </h2>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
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
                placeholder="Search turf, customer, phone or booking ID..."
                aria-label="Search bookings"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div className="relative lg:w-52 lg:shrink-0">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                aria-label="Filter bookings by status"
                className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              >
                {STATUS_OPTIONS.map((option) => (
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Showing{" "}
              <span className="font-bold text-slate-700">
                {filteredBookings.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-700">
                {bookings.length}
              </span>{" "}
              bookings
            </p>

            {(search || statusFilter !== "all") && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-emerald-600 transition hover:text-emerald-700"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </Reveal>

      {/* Booking List */}

      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Booking Requests
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              All customer reservations for your turfs.
            </p>
          </div>

          {loading && (
            <div
              className="flex items-center gap-2 text-xs font-semibold text-emerald-600"
              role="status"
            >
              <Loader2
                size={15}
                className="animate-spin"
              />
              Updating...
            </div>
          )}
        </div>

        {filteredBookings.length === 0 ? (
          <Reveal>
            <EmptyState
              hasBookings={bookings.length > 0}
              onClear={clearFilters}
            />
          </Reveal>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredBookings.map((booking, index) => (
                <motion.div
                  key={booking._id}
                  layout
                  initial={{
                    opacity: 0,
                    y: -20,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -8,
                  }}
                  transition={{
                    duration: 0.3,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <BookingCard
                    booking={booking}
                    index={index}
                    updatingId={updatingId}
                    onUpdateStatus={updateBookingStatus}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer Information */}

      {bookings.length > 0 && (
        <Reveal>
          <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600">
                <CalendarCheck size={18} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  Keep your bookings up to date
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Review pending requests and confirm reservations
                  when they are ready.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              Booking Management
              <ArrowUpRight size={14} />
            </div>
          </div>
        </Reveal>
      )}
    </section>
  );
};

export default OwnerBookings;
