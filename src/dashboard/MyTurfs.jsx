
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Plus,
  MapPin,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  CalendarDays,
  Search,
  RefreshCw,
  SlidersHorizontal,
  Building2,
  X,
  CheckCircle2,
  Clock3,
  XCircle,
  ArrowUpRight,
  MapPinned,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthContext from "../contexts/AuthContext";
import { auth } from "../firebase/firebase.config";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const STATUS_STYLES = {
  approved:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
  active:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending:
    "border-amber-200 bg-amber-50 text-amber-700",
  rejected:
    "border-red-200 bg-red-50 text-red-700",
};

const STATUS_FILTERS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved / Active" },
  { value: "rejected", label: "Rejected" },
];

const formatPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount) || amount < 0) {
    return "N/A";
  }

  return `৳${amount.toLocaleString("en-BD")}`;
};

const normalizeStatus = (status) =>
  String(status || "").trim().toLowerCase();

const getStatusLabel = (status) => {
  if (!status) return "Unknown";

  return String(status)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getStatusStyle = (status) =>
  STATUS_STYLES[normalizeStatus(status)] ||
  "border-slate-200 bg-slate-50 text-slate-600";

const matchesStatusFilter = (status, filter) => {
  const normalized = normalizeStatus(status);

  if (filter === "all") return true;

  if (filter === "approved") {
    return normalized === "approved" || normalized === "active";
  }

  return normalized === filter;
};

const revealVariants = {
  hidden: {
    opacity: 0,
    y: -20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const AnimatedSection = ({
  children,
  className = "",
  delay = 0,
  reducedMotion = false,
  ...props
}) => (
  <motion.section
    initial={reducedMotion ? false : "hidden"}
    whileInView={reducedMotion ? undefined : "visible"}
    viewport={{ once: true, amount: 0.1 }}
    variants={revealVariants}
    transition={{ delay }}
    className={className}
    {...props}
  >
    {children}
  </motion.section>
);

const StatCard = ({
  icon: Icon,
  label,
  value,
  active,
  color,
  onClick,
  index,
  reducedMotion,
}) => {
  const colors = {
    slate: "bg-slate-100 text-slate-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={reducedMotion ? false : { opacity: 0, y: -20 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: reducedMotion ? 0 : index * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      whileTap={reducedMotion ? undefined : { scale: 0.985 }}
      className={`group flex min-w-0 items-center gap-3 rounded-2xl border p-4 text-left transition-colors duration-200 sm:gap-4 sm:p-5 ${
        active
          ? "border-emerald-300 bg-emerald-50/70 shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
      }`}
      aria-pressed={active}
    >
      <div
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl sm:size-12 ${colors[color]}`}
      >
        <Icon size={21} />
      </div>

      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">
          {label}
        </p>

        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {value}
        </p>
      </div>
    </motion.button>
  );
};

const MyTurfs = () => {
  const { currentUser } = useContext(AuthContext);
  const shouldReduceMotion = useReducedMotion();

  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const requestControllerRef = useRef(null);
  const userEmail = currentUser?.email;

  const fetchMyTurfs = useCallback(
    async () => {
      requestControllerRef.current?.abort();

      const controller = new AbortController();
      requestControllerRef.current = controller;

      if (!userEmail) {
        setTurfs([]);
        setLoadError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError("");

      try {
        const token = await auth.currentUser?.getIdToken();

        if (!token) {
          throw new Error("Please sign in to view your turf listings.");
        }

        const response = await fetch(
          `${API_URL}/owner/turfs/${encodeURIComponent(
            userEmail
          )}`,
          {
            signal: controller.signal,
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message ||
              data?.error ||
              "Unable to load your turf listings."
          );
        }

        if (data?.success === false) {
          throw new Error(
            data.message ||
              data.error ||
              "Unable to load your turf listings."
          );
        }

        if (!Array.isArray(data?.turfs)) {
          throw new Error("The server returned an invalid turf list.");
        }

        if (!controller.signal.aborted) {
          setTurfs(data.turfs);
        }
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Fetch my turfs error:", error);

        if (!controller.signal.aborted) {
          setLoadError(error.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [userEmail]
  );

  useEffect(() => {
    // The effect intentionally starts the data request and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMyTurfs();

    return () => {
      requestControllerRef.current?.abort();
    };
  }, [fetchMyTurfs]);

  const filteredTurfs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return turfs.filter((turf) => {
      const searchableFields = [
        turf.name,
        turf.location,
        turf.surface,
        turf.area,
        turf.sport,
      ];

      const matchesSearch =
        !query ||
        searchableFields.some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const matchesStatus = matchesStatusFilter(
        turf.status,
        statusFilter
      );

      return matchesSearch && matchesStatus;
    });
  }, [turfs, search, statusFilter]);

  const statusCounts = useMemo(() => {
    return turfs.reduce(
      (counts, turf) => {
        const status = normalizeStatus(turf.status);

        counts.all += 1;

        if (status === "pending") counts.pending += 1;

        if (status === "approved" || status === "active") {
          counts.approved += 1;
        }

        if (status === "rejected") counts.rejected += 1;

        return counts;
      },
      {
        all: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
      }
    );
  }, [turfs]);

  const handleRefresh = () => {
    fetchMyTurfs();
  };

  const handleDelete = async (id) => {
    const turf = turfs.find((item) => item._id === id);

    if (!turf || deleteLoading !== null) return;

    const confirmed = window.confirm(
      `Delete "${turf.name || "this turf"}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeleteLoading(id);

    try {
      const token = await auth.currentUser?.getIdToken();

      if (!token) {
        throw new Error("Please sign in to delete this turf.");
      }

      const response = await fetch(`${API_URL}/turfs/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete turf.");
      }

      setTurfs((previous) =>
        previous.filter((item) => item._id !== id)
      );

      toast.success("Turf deleted successfully.");
    } catch (error) {
      console.error("Delete turf error:", error);
      toast.error(error.message || "Failed to delete turf.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  if (loading && turfs.length === 0) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-4">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50">
          <Loader2
            size={27}
            className="animate-spin text-emerald-600"
          />
        </div>

        <div className="text-center">
          <p className="font-semibold text-slate-800">
            Loading your turfs
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Please wait while we fetch your listings.
          </p>
        </div>
      </div>
    );
  }

  if (loadError && turfs.length === 0) {
    return (
      <div className="mx-auto flex min-h-[420px] max-w-lg flex-col items-center justify-center px-5 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle size={29} />
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-900">
          Couldn't load your turfs
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {loadError}
        </p>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Try again
        </button>
      </div>
    );
  }

  return (
    <main className="min-w-0 space-y-6 bg-slate-50/60 p-4 sm:p-6 lg:space-y-8 lg:p-8">
      {/* Header */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Building2 size={15} />
            </span>

            <p className="text-sm font-semibold text-emerald-700">
              Venue Management
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
            My Turfs
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
            Manage your venues, monitor listing status, and keep track of
            your turf bookings.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            aria-label="Refresh turf listings"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            to="/owner-dashboard/add-turf"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            <Plus size={18} />
            Add New Turf
          </Link>
        </div>
      </AnimatedSection>

      {/* Summary */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        delay={0.04}
        className="space-y-3"
        aria-label="Turf listing summary"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Listing Overview
          </h2>

          <span className="text-xs font-medium text-slate-500">
            {turfs.length} total listings
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Building2}
            label="All Turfs"
            value={statusCounts.all}
            active={statusFilter === "all"}
            color="slate"
            onClick={() => setStatusFilter("all")}
            index={0}
            reducedMotion={shouldReduceMotion}
          />

          <StatCard
            icon={Clock3}
            label="Pending Review"
            value={statusCounts.pending}
            active={statusFilter === "pending"}
            color="amber"
            onClick={() => setStatusFilter("pending")}
            index={1}
            reducedMotion={shouldReduceMotion}
          />

          <StatCard
            icon={CheckCircle2}
            label="Approved / Active"
            value={statusCounts.approved}
            active={statusFilter === "approved"}
            color="emerald"
            onClick={() => setStatusFilter("approved")}
            index={2}
            reducedMotion={shouldReduceMotion}
          />

          <StatCard
            icon={XCircle}
            label="Rejected"
            value={statusCounts.rejected}
            active={statusFilter === "rejected"}
            color="red"
            onClick={() => setStatusFilter("rejected")}
            index={3}
            reducedMotion={shouldReduceMotion}
          />
        </div>
      </AnimatedSection>

      {/* Search and Filters */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        delay={0.06}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by turf name, location, or surface..."
              aria-label="Search turf listings"
              className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pl-11 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <div className="flex min-w-0 items-center gap-2 lg:w-56">
            <SlidersHorizontal
              size={17}
              className="shrink-0 text-slate-400"
            />

            <label htmlFor="turf-status" className="sr-only">
              Filter by status
            </label>

            <select
              id="turf-status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            >
              {STATUS_FILTERS.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Showing{" "}
            <span className="font-bold text-slate-800">
              {filteredTurfs.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-slate-800">
              {turfs.length}
            </span>{" "}
            listings
          </p>

          {(search || statusFilter !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 transition hover:text-emerald-800 sm:text-sm"
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>
      </AnimatedSection>

      {/* Recoverable refresh error */}
      {loadError && turfs.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            {loadError} Showing the previously loaded listings.
          </span>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="shrink-0 font-semibold underline underline-offset-2 disabled:opacity-60"
          >
            Retry
          </button>
        </div>
      )}

      {/* Section Heading */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Your Turf Listings
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage and organize all your registered venues.
          </p>
        </div>

        {loading && (
          <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700">
            <Loader2 size={14} className="animate-spin" />
            Updating...
          </span>
        )}
      </AnimatedSection>

      {/* Empty State */}
      {turfs.length === 0 ? (
        <AnimatedSection
          reducedMotion={shouldReduceMotion}
          className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm sm:py-16"
        >
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Building2 size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No turfs yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            You haven't added any turf listings yet. Add your first venue
            to start managing its bookings.
          </p>

          <Link
            to="/owner-dashboard/add-turf"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <Plus size={17} />
            Add Your First Turf
          </Link>
        </AnimatedSection>
      ) : filteredTurfs.length === 0 ? (
        <AnimatedSection
          reducedMotion={shouldReduceMotion}
          className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm"
        >
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Search size={25} />
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No matching turfs
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try another search term or select a different status.
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <RefreshCw size={15} />
            Reset filters
          </button>
        </AnimatedSection>
      ) : (
        /* Turf Grid */
        <div
          aria-label="Your turf listings"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3"
        >
          {filteredTurfs.map((turf, index) => (
            <motion.article
              key={turf._id}
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, y: -20 }
              }
              whileInView={
                shouldReduceMotion
                  ? undefined
                  : { opacity: 1, y: 0 }
              }
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.5,
                delay: shouldReduceMotion
                  ? 0
                  : (index % 3) * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={
                shouldReduceMotion ? undefined : { y: -4 }
              }
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow duration-300 hover:border-emerald-200 hover:shadow-xl"
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden bg-slate-100 sm:h-52">
                {turf.image ? (
                  <img
                    src={turf.image}
                    alt={turf.name || "Turf venue"}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <MapPin size={40} strokeWidth={1.5} />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />

                <span
                  className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-sm backdrop-blur-sm ${getStatusStyle(
                    turf.status
                  )}`}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {getStatusLabel(turf.status)}
                </span>

                <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2 text-white">
                  <MapPinned size={15} className="shrink-0" />
                  <span className="truncate text-xs font-medium text-white/95">
                    {turf.area || turf.location || "Location unavailable"}
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="min-w-0">
                  <h3
                    className="truncate text-lg font-bold text-slate-900"
                    title={turf.name || ""}
                  >
                    {turf.name || "Untitled Turf"}
                  </h3>

                  <div className="mt-2 flex items-start gap-2 text-sm text-slate-500">
                    <MapPin
                      size={16}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />

                    <span className="line-clamp-2 leading-5">
                      {turf.location || "Location not available"}
                    </span>
                  </div>
                </div>

                {/* Price and Surface */}
                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      Price per hour
                    </p>

                    <p className="mt-1 truncate text-lg font-bold text-slate-900">
                      {formatPrice(turf.price)}
                    </p>
                  </div>

                  <div className="min-w-0 border-l border-slate-200 pl-3">
                    <p className="text-xs font-medium text-slate-500">
                      Surface
                    </p>

                    <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                      {turf.surface || "Not specified"}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-auto pt-5">
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/owner-dashboard/turfs/edit/${turf._id}`}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      <Pencil size={15} />
                      Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(turf._id)}
                      disabled={deleteLoading !== null}
                      aria-label={`Delete ${turf.name || "turf"}`}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deleteLoading === turf._id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}

                      {deleteLoading === turf._id
                        ? "Deleting"
                        : "Delete"}
                    </button>
                  </div>

                  <Link
                    to={`/owner-dashboard/bookings?turfId=${encodeURIComponent(
                      turf._id
                    )}`}
                    className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  >
                    <CalendarDays size={16} />
                    View Bookings
                    <ArrowUpRight
                      size={15}
                      className="ml-auto opacity-80"
                    />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyTurfs;
