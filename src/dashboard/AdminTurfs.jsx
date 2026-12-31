
import { useMemo, useState } from "react";

import {
  Search,
  MapPinned,
  Eye,
  Check,
  X,
  Building2,
  ShieldCheck,
  Clock3,
  CircleCheck,
  CircleX,
  MapPin,
  Filter,
  X as CloseIcon,
  RotateCcw,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

const initialTurfs = [
  {
    id: 1,
    name: "Mirpur Football Turf",
    owner: "Arif Hossain",
    location: "Mirpur, Dhaka",
    price: "৳1,500/hr",
    status: "Approved",
    sport: "Football",
    surface: "Artificial Grass",
    joined: "10 Aug 2026",
  },
  {
    id: 2,
    name: "Uttara Sports Arena",
    owner: "Tanvir Ahmed",
    location: "Uttara, Dhaka",
    price: "৳1,800/hr",
    status: "Pending",
    sport: "Football",
    surface: "Artificial Grass",
    joined: "08 Aug 2026",
  },
  {
    id: 3,
    name: "Dhanmondi Turf Zone",
    owner: "Fahim Rahman",
    location: "Dhanmondi, Dhaka",
    price: "৳1,200/hr",
    status: "Approved",
    sport: "Football",
    surface: "Synthetic Grass",
    joined: "04 Aug 2026",
  },
  {
    id: 4,
    name: "Banani Sports Club",
    owner: "Sakib Khan",
    location: "Banani, Dhaka",
    price: "৳2,000/hr",
    status: "Rejected",
    sport: "Football",
    surface: "Artificial Grass",
    joined: "01 Aug 2026",
  },
];

const ease = [0.22, 1, 0.36, 1];

const filters = [
  { label: "All Turfs", value: "All" },
  { label: "Pending", value: "Pending" },
  { label: "Approved", value: "Approved" },
  { label: "Rejected", value: "Rejected" },
];

const statusStyles = {
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/10",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-600/10",
};

const Section = ({
  children,
  className = "",
  delay = 0,
  reducedMotion,
}) => (
  <motion.section
    initial={
      reducedMotion
        ? false
        : {
            opacity: 0,
            y: -20,
          }
    }
    whileInView={
      reducedMotion ? undefined : { opacity: 1, y: 0 }
    }
    viewport={{
      once: true,
      amount: 0.12,
    }}
    transition={{
      duration: reducedMotion ? 0 : 0.55,
      delay: reducedMotion ? 0 : delay,
      ease,
    }}
    className={className}
  >
    {children}
  </motion.section>
);

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
  reducedMotion,
  delay = 0,
}) => (
  <motion.div
    initial={
      reducedMotion
        ? false
        : {
            opacity: 0,
            y: -20,
          }
    }
    whileInView={
      reducedMotion ? undefined : { opacity: 1, y: 0 }
    }
    viewport={{
      once: true,
      amount: 0.15,
    }}
    transition={{
      duration: reducedMotion ? 0 : 0.5,
      delay: reducedMotion ? 0 : delay,
      ease,
    }}
    whileHover={
      reducedMotion
        ? undefined
        : {
            y: -4,
            transition: {
              duration: 0.2,
            },
          }
    }
    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition-shadow duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/[0.04]"
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          {value}
        </p>

        <p className="mt-1 text-[11px] text-slate-400">
          {description}
        </p>
      </div>

      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
      >
        <Icon size={21} strokeWidth={1.9} />
      </div>
    </div>
  </motion.div>
);

const AdminTurfs = () => {
  const reducedMotion = useReducedMotion();

  const [turfs, setTurfs] = useState(initialTurfs);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedTurf, setSelectedTurf] = useState(null);

  const stats = useMemo(() => {
    const approved = turfs.filter(
      (turf) => turf.status === "Approved"
    ).length;

    const pending = turfs.filter(
      (turf) => turf.status === "Pending"
    ).length;

    const rejected = turfs.filter(
      (turf) => turf.status === "Rejected"
    ).length;

    return {
      total: turfs.length,
      approved,
      pending,
      rejected,
    };
  }, [turfs]);

  const filteredTurfs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return turfs.filter((turf) => {
      const matchesSearch =
        !query ||
        turf.name.toLowerCase().includes(query) ||
        turf.owner.toLowerCase().includes(query) ||
        turf.location.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" || turf.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [turfs, search, filter]);

  const handleStatusChange = (turf, nextStatus) => {
    const action =
      nextStatus === "Approved"
        ? "approve"
        : nextStatus === "Rejected"
          ? "reject"
          : "move back to pending";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${turf.name}"?`
    );

    if (!confirmed) return;

    setTurfs((previousTurfs) =>
      previousTurfs.map((item) =>
        item.id === turf.id
          ? {
              ...item,
              status: nextStatus,
            }
          : item
      )
    );

    if (selectedTurf?.id === turf.id) {
      setSelectedTurf((previous) => ({
        ...previous,
        status: nextStatus,
      }));
    }
  };

  const getFilterCount = (value) => {
    if (value === "All") return stats.total;
    if (value === "Approved") return stats.approved;
    if (value === "Pending") return stats.pending;
    if (value === "Rejected") return stats.rejected;

    return 0;
  };

  return (
    <div className="space-y-6 sm:space-y-7">

      {/* Page Header */}
      <Section reducedMotion={reducedMotion}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-600">
                Turf Management
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Manage Turfs
            </h1>

            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500">
              Review turf listings, manage approval requests and maintain quality across Khelaro.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
            <MapPinned
              size={16}
              className="text-emerald-600"
            />

            <span className="text-xs font-semibold text-slate-600">
              {stats.total} Listed Turfs
            </span>
          </div>
        </div>
      </Section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Turfs"
          value={stats.total.toLocaleString()}
          description="All submitted listings"
          icon={Building2}
          iconStyle="bg-blue-50 text-blue-600"
          reducedMotion={reducedMotion}
        />

        <StatCard
          title="Approved Turfs"
          value={stats.approved.toLocaleString()}
          description="Available approved listings"
          icon={CircleCheck}
          iconStyle="bg-emerald-50 text-emerald-600"
          reducedMotion={reducedMotion}
          delay={0.06}
        />

        <StatCard
          title="Pending Requests"
          value={stats.pending.toLocaleString()}
          description="Awaiting admin review"
          icon={Clock3}
          iconStyle="bg-amber-50 text-amber-600"
          reducedMotion={reducedMotion}
          delay={0.12}
        />

        <StatCard
          title="Rejected Turfs"
          value={stats.rejected.toLocaleString()}
          description="Rejected turf listings"
          icon={CircleX}
          iconStyle="bg-rose-50 text-rose-600"
          reducedMotion={reducedMotion}
          delay={0.18}
        />

      </section>

      {/* Search and Filters */}
      <Section
        reducedMotion={reducedMotion}
        delay={0.04}
      >
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02] sm:p-5">

          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

            {/* Search */}
            <div className="relative w-full xl:max-w-md">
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
                placeholder="Search turf, owner or location..."
                aria-label="Search turfs"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <CloseIcon size={15} />
                </button>
              )}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                <Filter size={15} />
                Filter:
              </div>

              {filters.map((item) => {
                const isActive = filter === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFilter(item.value)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 ${
                      isActive
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/15"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    {item.label}

                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {getFilterCount(item.value)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-800">
                {filteredTurfs.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-800">
                {stats.total}
              </span>{" "}
              turfs
            </p>

            {(search || filter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
                className="text-xs font-bold text-emerald-600 transition hover:text-emerald-700"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </Section>

      {/* Turf Table */}
      <Section reducedMotion={reducedMotion}>
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">

          {/* Table Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                All Turf Listings
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review and manage submitted turf information.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
              <MapPinned
                size={15}
                className="text-slate-400"
              />

              <span className="text-xs font-semibold text-slate-600">
                {filteredTurfs.length} results
              </span>
            </div>
          </div>

          {/* Table */}
          {filteredTurfs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">

                <thead>
                  <tr className="bg-slate-50/80">
                    {[
                      "Turf",
                      "Owner",
                      "Location",
                      "Price",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className={`whitespace-nowrap px-5 py-4 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:px-6 ${
                          heading === "Actions"
                            ? "text-right"
                            : ""
                        }`}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence initial={false}>
                    {filteredTurfs.map((turf) => {
                      const isPending =
                        turf.status === "Pending";

                      const isApproved =
                        turf.status === "Approved";

                      return (
                        <motion.tr
                          key={turf.id}
                          layout={!reducedMotion}
                          initial={
                            reducedMotion
                              ? false
                              : {
                                  opacity: 0,
                                  y: -20,
                                }
                          }
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          exit={
                            reducedMotion
                              ? undefined
                              : {
                                  opacity: 0,
                                  y: -8,
                                }
                          }
                          transition={{
                            duration: reducedMotion ? 0 : 0.3,
                            ease,
                          }}
                          className="transition-colors duration-200 hover:bg-slate-50/80"
                        >

                          {/* Turf */}
                          <td className="px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                                <MapPinned size={18} />
                              </div>

                              <div className="min-w-0">
                                <p className="max-w-[190px] truncate text-xs font-bold text-slate-800">
                                  {turf.name}
                                </p>

                                <p className="mt-1 text-[11px] text-slate-400">
                                  {turf.sport || "Sports Turf"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Owner */}
                          <td className="px-5 py-4 sm:px-6">
                            <p className="whitespace-nowrap text-xs font-semibold text-slate-700">
                              {turf.owner}
                            </p>
                          </td>

                          {/* Location */}
                          <td className="px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-500">
                              <MapPin
                                size={13}
                                className="shrink-0 text-slate-400"
                              />

                              {turf.location}
                            </div>
                          </td>

                          {/* Price */}
                          <td className="whitespace-nowrap px-5 py-4 text-xs font-bold text-slate-800 sm:px-6">
                            {turf.price}
                          </td>

                          {/* Status */}
                          <td className="px-5 py-4 sm:px-6">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${
                                statusStyles[turf.status] ||
                                statusStyles.Pending
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />

                              {turf.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4 sm:px-6">
                            <div className="flex items-center justify-end gap-1.5">

                              <button
                                type="button"
                                title="View turf"
                                aria-label={`View ${turf.name}`}
                                onClick={() =>
                                  setSelectedTurf(turf)
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                              >
                                <Eye size={17} />
                              </button>

                              {isPending ? (
                                <>
                                  <button
                                    type="button"
                                    title="Approve turf"
                                    aria-label={`Approve ${turf.name}`}
                                    onClick={() =>
                                      handleStatusChange(
                                        turf,
                                        "Approved"
                                      )
                                    }
                                    className="flex h-9 w-9 items-center justify-center rounded-lg text-emerald-600 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                  >
                                    <Check size={18} />
                                  </button>

                                  <button
                                    type="button"
                                    title="Reject turf"
                                    aria-label={`Reject ${turf.name}`}
                                    onClick={() =>
                                      handleStatusChange(
                                        turf,
                                        "Rejected"
                                      )
                                    }
                                    className="flex h-9 w-9 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                                  >
                                    <X size={18} />
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  title={
                                    isApproved
                                      ? "Revoke approval"
                                      : "Move to pending"
                                  }
                                  aria-label={
                                    isApproved
                                      ? `Revoke approval for ${turf.name}`
                                      : `Move ${turf.name} to pending`
                                  }
                                  onClick={() =>
                                    handleStatusChange(
                                      turf,
                                      "Pending"
                                    )
                                  }
                                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-amber-50 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                >
                                  <RotateCcw size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          ) : (
            /* Empty State */
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <MapPinned size={24} />
              </div>

              <h3 className="mt-4 text-base font-bold text-slate-800">
                No turfs found
              </h3>

              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                No turf matches your search or selected status filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
                className="mt-5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-95"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Table Footer */}
          {filteredTurfs.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
              <p className="text-[11px] text-slate-400">
                Showing {filteredTurfs.length} turf listings
              </p>

              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
                <ShieldCheck
                  size={14}
                  className="text-emerald-600"
                />

                Turf approval management
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Turf Details Modal */}
      <AnimatePresence>
        {selectedTurf && (
          <>
            <motion.button
              type="button"
              aria-label="Close turf details"
              onClick={() => setSelectedTurf(null)}
              className="fixed inset-0 z-40 cursor-default bg-slate-950/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.2,
              }}
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="turf-modal-title"
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: -20,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -10,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.25,
                ease,
              }}
            >
              <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/15">

                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <h2
                      id="turf-modal-title"
                      className="text-base font-bold text-slate-900"
                    >
                      Turf Details
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Listing information and approval status
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedTurf(null)}
                    aria-label="Close modal"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    <CloseIcon size={19} />
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex items-start gap-4 rounded-xl bg-slate-50 p-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <MapPinned size={23} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900">
                        {selectedTurf.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {selectedTurf.sport}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          selectedTurf.status === "Approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : selectedTurf.status === "Rejected"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {selectedTurf.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <span className="text-xs text-slate-400">
                        Owner
                      </span>

                      <span className="text-xs font-semibold text-slate-800">
                        {selectedTurf.owner}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <span className="text-xs text-slate-400">
                        Location
                      </span>

                      <span className="text-right text-xs font-semibold text-slate-800">
                        {selectedTurf.location}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <span className="text-xs text-slate-400">
                        Price per hour
                      </span>

                      <span className="text-xs font-bold text-slate-900">
                        {selectedTurf.price}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <span className="text-xs text-slate-400">
                        Surface
                      </span>

                      <span className="text-xs font-semibold text-slate-800">
                        {selectedTurf.surface}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400">
                        Submitted
                      </span>

                      <span className="text-xs font-semibold text-slate-800">
                        {selectedTurf.joined}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                    <ShieldCheck
                      size={17}
                      className="shrink-0 text-emerald-600"
                    />

                    <p className="text-[11px] leading-relaxed text-emerald-800">
                      This listing uses local demo data. Approval changes are not saved to the database.
                    </p>
                  </div>

                  {selectedTurf.status === "Pending" && (
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(
                            selectedTurf,
                            "Approved"
                          )
                        }
                        className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
                      >
                        <Check size={16} />
                        Approve
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(
                            selectedTurf,
                            "Rejected"
                          )
                        }
                        className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-3 text-xs font-bold text-rose-600 transition hover:bg-rose-50 active:scale-[0.98]"
                      >
                        <X size={16} />
                        Reject
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedTurf(null)}
                    className="mt-3 w-full rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-[0.98]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminTurfs;
