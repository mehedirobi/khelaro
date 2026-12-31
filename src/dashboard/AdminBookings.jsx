
import { useMemo, useState } from "react";

import {
  Search,
  CalendarCheck,
  Eye,
  Clock3,
  CircleCheck,
  CircleX,
  CalendarDays,
  Users,
  MapPin,
  Wallet,
  X,
  Filter,
  Hash,
  ShieldCheck,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

const initialBookings = [
  {
    id: "#BK-1001",
    customer: "Mehedi Hasan",
    turf: "Mirpur Football Turf",
    owner: "Arif Hossain",
    date: "27 Aug 2026",
    time: "06:00 PM - 07:00 PM",
    amount: 1500,
    status: "Confirmed",
  },
  {
    id: "#BK-1002",
    customer: "Rakib Ahmed",
    turf: "Uttara Sports Arena",
    owner: "Tanvir Ahmed",
    date: "28 Aug 2026",
    time: "07:00 PM - 08:00 PM",
    amount: 1800,
    status: "Pending",
  },
  {
    id: "#BK-1003",
    customer: "Siam Rahman",
    turf: "Dhanmondi Turf Zone",
    owner: "Fahim Rahman",
    date: "29 Aug 2026",
    time: "08:00 PM - 09:00 PM",
    amount: 1200,
    status: "Completed",
  },
  {
    id: "#BK-1004",
    customer: "Nafis Islam",
    turf: "Banani Sports Club",
    owner: "Sakib Khan",
    date: "30 Aug 2026",
    time: "09:00 PM - 10:00 PM",
    amount: 2000,
    status: "Cancelled",
  },
];

const ease = [0.22, 1, 0.36, 1];

const filters = [
  { label: "All Bookings", value: "All" },
  { label: "Pending", value: "Pending" },
  { label: "Confirmed", value: "Confirmed" },
  { label: "Completed", value: "Completed" },
  { label: "Cancelled", value: "Cancelled" },
];

const statusStyles = {
  Confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/10",
  Completed: "bg-blue-50 text-blue-700 ring-blue-600/10",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-600/10",
};

const formatCurrency = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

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
      <div className="min-w-0">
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

const AdminBookings = () => {
  const reducedMotion = useReducedMotion();

  const [bookings] = useState(initialBookings);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const stats = useMemo(() => {
    const totalAmount = bookings.reduce(
      (sum, booking) =>
        booking.status !== "Cancelled"
          ? sum + Number(booking.amount || 0)
          : sum,
      0
    );

    return {
      total: bookings.length,

      pending: bookings.filter(
        (booking) => booking.status === "Pending"
      ).length,

      confirmed: bookings.filter(
        (booking) => booking.status === "Confirmed"
      ).length,

      completed: bookings.filter(
        (booking) => booking.status === "Completed"
      ).length,

      cancelled: bookings.filter(
        (booking) => booking.status === "Cancelled"
      ).length,

      totalAmount,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesSearch =
        !query ||
        booking.id.toLowerCase().includes(query) ||
        booking.customer.toLowerCase().includes(query) ||
        booking.turf.toLowerCase().includes(query) ||
        booking.owner.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" || booking.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [bookings, search, filter]);

  const getFilterCount = (value) => {
    if (value === "All") return stats.total;
    if (value === "Pending") return stats.pending;
    if (value === "Confirmed") return stats.confirmed;
    if (value === "Completed") return stats.completed;
    if (value === "Cancelled") return stats.cancelled;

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
                Booking Management
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              All Bookings
            </h1>

            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500">
              Monitor customer reservations, booking statuses and transactions across Khelaro.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
            <CalendarCheck
              size={16}
              className="text-emerald-600"
            />

            <span className="text-xs font-semibold text-slate-600">
              {stats.total} Total Bookings
            </span>
          </div>
        </div>
      </Section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Bookings"
          value={stats.total.toLocaleString()}
          description="All platform reservations"
          icon={CalendarCheck}
          iconStyle="bg-blue-50 text-blue-600"
          reducedMotion={reducedMotion}
        />

        <StatCard
          title="Confirmed"
          value={stats.confirmed.toLocaleString()}
          description="Successfully confirmed"
          icon={CircleCheck}
          iconStyle="bg-emerald-50 text-emerald-600"
          reducedMotion={reducedMotion}
          delay={0.06}
        />

        <StatCard
          title="Pending"
          value={stats.pending.toLocaleString()}
          description="Awaiting confirmation"
          icon={Clock3}
          iconStyle="bg-amber-50 text-amber-600"
          reducedMotion={reducedMotion}
          delay={0.12}
        />

        <StatCard
          title="Completed"
          value={stats.completed.toLocaleString()}
          description="Successfully completed"
          icon={ShieldCheck}
          iconStyle="bg-violet-50 text-violet-600"
          reducedMotion={reducedMotion}
          delay={0.18}
        />

      </section>

      {/* Booking Summary */}
      <Section reducedMotion={reducedMotion}>
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:grid-cols-3">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Wallet size={19} />
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-400">
                Non-cancelled Booking Value
              </p>

              <p className="mt-0.5 text-lg font-extrabold text-slate-900">
                {formatCurrency(stats.totalAmount)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:border-l sm:border-slate-100 sm:pl-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock3 size={19} />
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-400">
                Awaiting Action
              </p>

              <p className="mt-0.5 text-lg font-extrabold text-slate-900">
                {stats.pending} Bookings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:border-l sm:border-slate-100 sm:pl-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <CircleX size={19} />
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-400">
                Cancelled Bookings
              </p>

              <p className="mt-0.5 text-lg font-extrabold text-slate-900">
                {stats.cancelled} Bookings
              </p>
            </div>
          </div>

        </div>
      </Section>

      {/* Search and Filters */}
      <Section reducedMotion={reducedMotion}>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">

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
                placeholder="Search ID, customer, turf or owner..."
                aria-label="Search bookings"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={15} />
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
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-200 ${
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
                {filteredBookings.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-800">
                {stats.total}
              </span>{" "}
              bookings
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

      {/* Booking Table */}
      <Section reducedMotion={reducedMotion}>
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Booking Records
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review customer reservations and their current status.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
              <CalendarDays
                size={15}
                className="text-slate-400"
              />

              <span className="text-xs font-semibold text-slate-600">
                {filteredBookings.length} Results
              </span>
            </div>
          </div>

          {filteredBookings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">

                <thead>
                  <tr className="bg-slate-50/80">
                    {[
                      "Booking",
                      "Customer",
                      "Turf",
                      "Date & Time",
                      "Amount",
                      "Status",
                      "Action",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className={`whitespace-nowrap px-5 py-4 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:px-6 ${
                          heading === "Action"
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
                    {filteredBookings.map((booking) => (
                      <motion.tr
                        key={booking.id}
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

                        {/* Booking ID */}
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                              <Hash size={15} />
                            </div>

                            <span className="whitespace-nowrap text-xs font-bold text-slate-800">
                              {booking.id.replace("#", "")}
                            </span>
                          </div>
                        </td>

                        {/* Customer */}
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                              {booking.customer.charAt(0)}
                            </div>

                            <div className="min-w-0">
                              <p className="whitespace-nowrap text-xs font-bold text-slate-800">
                                {booking.customer}
                              </p>

                              <p className="mt-0.5 whitespace-nowrap text-[10px] text-slate-400">
                                Owner: {booking.owner}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Turf */}
                        <td className="px-5 py-4 sm:px-6">
                          <p className="max-w-[180px] truncate text-xs font-semibold text-slate-700">
                            {booking.turf}
                          </p>
                        </td>

                        {/* Date and Time */}
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-start gap-2">
                            <CalendarDays
                              size={15}
                              className="mt-0.5 shrink-0 text-slate-400"
                            />

                            <div>
                              <p className="whitespace-nowrap text-xs font-semibold text-slate-700">
                                {booking.date}
                              </p>

                              <p className="mt-1 whitespace-nowrap text-[10px] text-slate-400">
                                {booking.time}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Amount */}
                        <td className="whitespace-nowrap px-5 py-4 text-xs font-extrabold text-slate-900 sm:px-6">
                          {formatCurrency(booking.amount)}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4 sm:px-6">
                          <span
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${
                              statusStyles[booking.status] ||
                              statusStyles.Pending
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />

                            {booking.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              title="View booking"
                              aria-label={`View booking ${booking.id}`}
                              onClick={() =>
                                setSelectedBooking(booking)
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                            >
                              <Eye size={17} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <CalendarCheck size={24} />
              </div>

              <h3 className="mt-4 text-base font-bold text-slate-800">
                No bookings found
              </h3>

              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                No booking matches your search or selected status filter.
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

          {filteredBookings.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
              <p className="text-[11px] text-slate-400">
                Showing {filteredBookings.length} booking records
              </p>

              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
                <ShieldCheck
                  size={14}
                  className="text-emerald-600"
                />

                Platform-wide booking overview
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Booking Details Modal */}
      <AnimatePresence>
        {selectedBooking && (
          <>
            <motion.button
              type="button"
              aria-label="Close booking details"
              onClick={() => setSelectedBooking(null)}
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
              aria-labelledby="booking-modal-title"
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
                      id="booking-modal-title"
                      className="text-base font-bold text-slate-900"
                    >
                      Booking Details
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Reservation information
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    aria-label="Close modal"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    <X size={19} />
                  </button>
                </div>

                <div className="p-5">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Booking ID
                        </p>

                        <p className="mt-1 text-sm font-extrabold text-slate-900">
                          {selectedBooking.id}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          selectedBooking.status === "Confirmed"
                            ? "bg-emerald-100 text-emerald-700"
                            : selectedBooking.status === "Completed"
                              ? "bg-blue-100 text-blue-700"
                              : selectedBooking.status === "Cancelled"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {selectedBooking.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">

                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Users size={17} />
                      </div>

                      <div>
                        <p className="text-[10px] font-medium text-slate-400">
                          Customer
                        </p>

                        <p className="mt-0.5 text-xs font-bold text-slate-800">
                          {selectedBooking.customer}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <MapPin size={17} />
                      </div>

                      <div>
                        <p className="text-[10px] font-medium text-slate-400">
                          Turf
                        </p>

                        <p className="mt-0.5 text-xs font-bold text-slate-800">
                          {selectedBooking.turf}
                        </p>

                        <p className="mt-1 text-[11px] text-slate-500">
                          Owner: {selectedBooking.owner}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                        <CalendarDays size={17} />
                      </div>

                      <div>
                        <p className="text-[10px] font-medium text-slate-400">
                          Date & Time
                        </p>

                        <p className="mt-0.5 text-xs font-bold text-slate-800">
                          {selectedBooking.date}
                        </p>

                        <p className="mt-1 text-[11px] text-slate-500">
                          {selectedBooking.time}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                        <Wallet size={17} />
                      </div>

                      <div>
                        <p className="text-[10px] font-medium text-slate-400">
                          Booking Amount
                        </p>

                        <p className="mt-0.5 text-base font-extrabold text-slate-900">
                          {formatCurrency(selectedBooking.amount)}
                        </p>
                      </div>
                    </div>

                  </div>

                  <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                    <ShieldCheck
                      size={16}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />

                    <p className="text-[11px] leading-relaxed text-emerald-800">
                      This page currently uses local demo data. Booking information is not connected to the database yet.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-[0.98]"
                  >
                    Close Details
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

export default AdminBookings;
