
import { useMemo } from "react";

import {
  Users,
  UserCheck,
  MapPinned,
  CalendarCheck,
  CircleDollarSign,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  TrendingUp,
  ClipboardCheck,
  BadgeCheck,
  CalendarClock,
  Activity,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { Link } from "react-router-dom";

const stats = [
  {
    title: "Total Users",
    value: "1,248",
    change: "+12.5%",
    description: "Compared to last month",
    icon: Users,
    href: "/admin-dashboard/users",
  },
  {
    title: "Total Owners",
    value: "86",
    change: "+8.2%",
    description: "Compared to last month",
    icon: UserCheck,
    href: "/admin-dashboard/owners",
  },
  {
    title: "Total Turfs",
    value: "142",
    change: "+14.4%",
    description: "Compared to last month",
    icon: MapPinned,
    href: "/admin-dashboard/turfs",
  },
  {
    title: "Total Bookings",
    value: "3,684",
    change: "+18.7%",
    description: "Compared to last month",
    icon: CalendarCheck,
    href: "/admin-dashboard/bookings",
  },
];

const recentBookings = [
  {
    id: "#BK-1001",
    customer: "Mehedi Hasan",
    turf: "Mirpur Football Turf",
    date: "27 Aug 2026",
    amount: "৳1,500",
    status: "Confirmed",
  },
  {
    id: "#BK-1002",
    customer: "Rakib Ahmed",
    turf: "Uttara Sports Arena",
    date: "28 Aug 2026",
    amount: "৳1,800",
    status: "Pending",
  },
  {
    id: "#BK-1003",
    customer: "Siam Rahman",
    turf: "Dhanmondi Turf Zone",
    date: "29 Aug 2026",
    amount: "৳1,200",
    status: "Confirmed",
  },
  {
    id: "#BK-1004",
    customer: "Nafis Islam",
    turf: "Banani Sports Club",
    date: "30 Aug 2026",
    amount: "৳2,000",
    status: "Cancelled",
  },
];

const revenueData = [
  { month: "Jan", value: 45 },
  { month: "Feb", value: 65 },
  { month: "Mar", value: 50 },
  { month: "Apr", value: 75 },
  { month: "May", value: 60 },
  { month: "Jun", value: 85 },
  { month: "Jul", value: 70 },
  { month: "Aug", value: 92 },
  { month: "Sep", value: 78 },
  { month: "Oct", value: 88 },
  { month: "Nov", value: 72 },
  { month: "Dec", value: 96 },
];

const pendingActions = [
  {
    title: "Turf approvals",
    count: 7,
    icon: ClipboardCheck,
    href: "/admin-dashboard/turfs",
    description: "Awaiting review",
  },
  {
    title: "Owner verification",
    count: 5,
    icon: BadgeCheck,
    href: "/admin-dashboard/owners",
    description: "Awaiting verification",
  },
  {
    title: "Pending bookings",
    count: 6,
    icon: CalendarClock,
    href: "/admin-dashboard/bookings",
    description: "Need attention",
  },
];

const statusStyles = {
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/10",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-600/10",
};

const ease = [0.22, 1, 0.36, 1];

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
  stat,
  index,
  reducedMotion,
}) => {
  const Icon = stat.icon;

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
      whileInView={
        reducedMotion ? undefined : { opacity: 1, y: 0 }
      }
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.5,
        delay: reducedMotion ? 0 : index * 0.07,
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
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition-colors duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/[0.05] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition duration-300 group-hover:bg-emerald-600 group-hover:text-white">
          <Icon size={21} strokeWidth={1.9} />
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
          <ArrowUpRight size={13} />
          {stat.change}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">
          {stat.title}
        </p>

        <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">
          {stat.value}
        </p>

        <p className="mt-2 text-[11px] text-slate-400">
          {stat.description}
        </p>
      </div>

      <Link
        to={stat.href}
        aria-label={`View ${stat.title}`}
        className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
      />
    </motion.div>
  );
};

const RevenueChart = ({ reducedMotion }) => {
  return (
    <div className="mt-8">
      <div className="flex h-48 items-end gap-2 sm:gap-3">
        {revenueData.map((item, index) => (
          <div
            key={item.month}
            className="group flex h-full min-w-0 flex-1 flex-col justify-end"
          >
            <div className="relative flex flex-1 items-end">
              <motion.div
                initial={
                  reducedMotion
                    ? false
                    : {
                        scaleY: 0,
                      }
                }
                whileInView={
                  reducedMotion ? undefined : { scaleY: 1 }
                }
                viewport={{
                  once: true,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.7,
                  delay: reducedMotion ? 0 : index * 0.045,
                  ease,
                }}
                style={{
                  height: `${item.value}%`,
                  transformOrigin: "top",
                }}
                className={`relative w-full overflow-hidden rounded-t-lg transition-colors duration-200 ${
                  index === revenueData.length - 1
                    ? "bg-emerald-600"
                    : "bg-emerald-100 group-hover:bg-emerald-300"
                }`}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-white/20" />
              </motion.div>
            </div>

            <span className="mt-3 text-center text-[10px] font-medium text-slate-400 sm:text-[11px]">
              {item.month}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />

          <span className="text-xs text-slate-500">
            Monthly revenue
          </span>
        </div>

        <span className="text-[11px] text-slate-400">
          Illustrative data
        </span>
      </div>
    </div>
  );
};

const PendingActions = () => {
  const totalPending = pendingActions.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock3 size={21} />
          </div>

          <div>
            <p className="text-sm font-bold text-slate-900">
              Pending Actions
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              Requires your attention
            </p>
          </div>
        </div>

        <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-amber-50 px-2 text-sm font-extrabold text-amber-700">
          {totalPending}
        </span>
      </div>

      <div className="mt-6 space-y-2.5">
        {pendingActions.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              to={item.href}
              className="group flex items-center gap-3 rounded-xl border border-transparent bg-slate-50/80 p-3 transition-all duration-200 hover:border-emerald-100 hover:bg-emerald-50/60"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm transition-colors group-hover:text-emerald-600">
                <Icon size={17} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-700">
                  {item.title}
                </p>

                <p className="mt-0.5 text-[10px] text-slate-400">
                  {item.description}
                </p>
              </div>

              <span className="text-sm font-extrabold text-slate-800">
                {item.count}
              </span>

              <ChevronRightIcon />
            </Link>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50/70 p-3">
        <p className="text-xs font-semibold text-amber-800">
          Action required
        </p>

        <p className="mt-1 text-[11px] leading-relaxed text-amber-700/80">
          Review pending requests to keep the platform running smoothly.
        </p>
      </div>
    </div>
  );
};

const ChevronRightIcon = () => (
  <ArrowRight
    size={15}
    className="shrink-0 text-slate-300 transition-all duration-200 group-hover:translate-x-1 group-hover:text-emerald-600"
  />
);

const RecentBookings = () => {
  const statusClass = (status) =>
    statusStyles[status.toLowerCase()] ||
    "bg-slate-100 text-slate-600 ring-slate-500/10";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Recent Bookings
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Latest booking activity on the platform
          </p>
        </div>

        <Link
          to="/admin-dashboard/bookings"
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
        >
          View all
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="bg-slate-50/80">
              {[
                "Booking",
                "Customer",
                "Turf",
                "Date",
                "Amount",
                "Status",
              ].map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:px-6"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {recentBookings.map((booking) => (
              <tr
                key={booking.id}
                className="transition-colors duration-200 hover:bg-slate-50/80"
              >
                <td className="whitespace-nowrap px-5 py-4 text-xs font-bold text-slate-800 sm:px-6">
                  {booking.id}
                </td>

                <td className="whitespace-nowrap px-5 py-4">
                  <p className="text-xs font-semibold text-slate-800">
                    {booking.customer}
                  </p>
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                  {booking.turf}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                  {booking.date}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-xs font-bold text-slate-800">
                  {booking.amount}
                </td>

                <td className="whitespace-nowrap px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${statusClass(
                      booking.status
                    )}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />

                    {booking.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 sm:px-6">
        <p className="text-[11px] text-slate-400">
          Showing {recentBookings.length} recent bookings
        </p>

        <Link
          to="/admin-dashboard/bookings"
          className="text-[11px] font-bold text-emerald-600 transition hover:text-emerald-700"
        >
          Manage bookings
        </Link>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const reducedMotion = useReducedMotion();

  const today = useMemo(() => {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date());
  }, []);

  return (
    <div className="space-y-6 sm:space-y-7">

      {/* Dashboard Header */}
      <Section reducedMotion={reducedMotion}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-600">
                Admin Overview
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Dashboard Overview
            </h1>

            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500">
              Monitor platform performance, manage activities and track your Khelaro ecosystem.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
            <Activity
              size={16}
              className="text-emerald-600"
            />

            <span className="text-xs font-semibold text-slate-600">
              {today}
            </span>
          </div>
        </div>
      </Section>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard
            key={stat.title}
            stat={stat}
            index={index}
            reducedMotion={reducedMotion}
          />
        ))}
      </section>

      {/* Revenue + Pending Actions */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Revenue */}
        <Section
          reducedMotion={reducedMotion}
          className="min-w-0 xl:col-span-2"
        >
          <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-600">
                    Total Revenue
                  </p>

                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    Overview
                  </span>
                </div>

                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  ৳5,84,500
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <TrendingUp size={14} />
                    +18.4%
                  </span>

                  <span className="text-xs text-slate-400">
                    from last month
                  </span>
                </div>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CircleDollarSign size={23} />
              </div>
            </div>

            <RevenueChart reducedMotion={reducedMotion} />
          </div>
        </Section>

        {/* Pending Actions */}
        <Section
          reducedMotion={reducedMotion}
          delay={0.08}
        >
          <PendingActions />
        </Section>
      </section>

      {/* Recent Bookings */}
      <Section
        reducedMotion={reducedMotion}
        delay={0.05}
      >
        <RecentBookings />
      </Section>
    </div>
  );
};

export default AdminDashboard;
