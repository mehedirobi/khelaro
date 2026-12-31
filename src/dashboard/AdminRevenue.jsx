
import {
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  TrendingUp,
  WalletCards,
  ChartNoAxesCombined,
  Receipt,
  ArrowRight,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
} from "framer-motion";
import { Link } from "react-router-dom";

const stats = [
  {
    title: "Total Revenue",
    value: "৳5,84,500",
    change: "+18.4%",
    description: "Compared to last period",
    icon: CircleDollarSign,
    color: "emerald",
  },
  {
    title: "This Month",
    value: "৳1,28,400",
    change: "+12.8%",
    description: "Monthly revenue growth",
    icon: TrendingUp,
    color: "blue",
  },
  {
    title: "Booking Revenue",
    value: "৳4,92,000",
    change: "+15.6%",
    description: "From turf bookings",
    icon: CalendarCheck,
    color: "violet",
  },
  {
    title: "Platform Earnings",
    value: "৳92,500",
    change: "+21.3%",
    description: "Platform commission",
    icon: WalletCards,
    color: "amber",
  },
];

const monthlyRevenue = [
  { month: "Jan", value: 42 },
  { month: "Feb", value: 55 },
  { month: "Mar", value: 48 },
  { month: "Apr", value: 68 },
  { month: "May", value: 60 },
  { month: "Jun", value: 76 },
  { month: "Jul", value: 72 },
  { month: "Aug", value: 92 },
];

const recentRevenue = [
  {
    name: "Mirpur Football Turf",
    date: "27 Aug 2026",
    amount: "৳1,500",
    status: "Paid",
  },
  {
    name: "Uttara Sports Arena",
    date: "28 Aug 2026",
    amount: "৳1,800",
    status: "Paid",
  },
  {
    name: "Dhanmondi Turf Zone",
    date: "29 Aug 2026",
    amount: "৳1,200",
    status: "Paid",
  },
  {
    name: "Banani Sports Club",
    date: "30 Aug 2026",
    amount: "৳2,000",
    status: "Paid",
  },
];

const colorStyles = {
  emerald: {
    icon: "bg-emerald-50 text-emerald-600",
    ring: "group-hover:ring-emerald-100",
  },
  blue: {
    icon: "bg-blue-50 text-blue-600",
    ring: "group-hover:ring-blue-100",
  },
  violet: {
    icon: "bg-violet-50 text-violet-600",
    ring: "group-hover:ring-violet-100",
  },
  amber: {
    icon: "bg-amber-50 text-amber-600",
    ring: "group-hover:ring-amber-100",
  },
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
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const Section = ({
  children,
  className = "",
  delay = 0,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      initial={reducedMotion ? false : "hidden"}
      whileInView={reducedMotion ? undefined : "visible"}
      viewport={{
        once: true,
        amount: 0.12,
      }}
      variants={revealVariants}
      transition={{
        delay: reducedMotion ? 0 : delay,
        duration: reducedMotion ? 0 : 0.55,
      }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

const StatCard = ({ stat, index }) => {
  const Icon = stat.icon;
  const styles = colorStyles[stat.color];
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: -20 }}
      whileInView={
        reducedMotion ? undefined : { opacity: 1, y: 0 }
      }
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reducedMotion ? 0 : 0.5,
        delay: reducedMotion ? 0 : index * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      className={`group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow duration-300 hover:shadow-lg ${styles.ring}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${styles.icon}`}
        >
          <Icon size={22} strokeWidth={1.8} />
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <ArrowUpRight size={13} />
          {stat.change}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">
          {stat.title}
        </p>

        <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
          {stat.value}
        </h3>

        <p className="mt-2 text-xs text-slate-400">
          {stat.description}
        </p>
      </div>
    </motion.div>
  );
};

const RevenueChart = () => {
  const reducedMotion = useReducedMotion();

  const maxValue = Math.max(
    ...monthlyRevenue.map((item) => item.value)
  );

  return (
    <Section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ChartNoAxesCombined size={19} />
            </div>

            <h2 className="text-base font-bold text-slate-900">
              Monthly Revenue
            </h2>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Revenue performance over the last 8 months.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
          <CalendarDays size={14} />
          2026
        </div>
      </div>

      <div className="mt-8">
        <div className="flex h-56 items-end gap-2 border-b border-slate-100 pb-0 sm:h-64 sm:gap-4">
          {monthlyRevenue.map((item, index) => {
            const height = (item.value / maxValue) * 100;
            const isHighest = item.value === maxValue;

            return (
              <div
                key={item.month}
                className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
              >
                <div className="relative flex h-full items-end">
                  <motion.div
                    initial={{
                      opacity: reducedMotion ? 1 : 0,
                      scaleY: reducedMotion ? 1 : 0,
                    }}
                    whileInView={
                      reducedMotion
                        ? undefined
                        : { opacity: 1, scaleY: 1 }
                    }
                    viewport={{ once: true }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.8,
                      delay: reducedMotion ? 0 : index * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      height: `${height}%`,
                      transformOrigin: "top",
                    }}
                    className={`relative w-full rounded-t-lg transition-colors duration-300 ${
                      isHighest
                        ? "bg-emerald-500 group-hover:bg-emerald-600"
                        : "bg-emerald-100 group-hover:bg-emerald-200"
                    }`}
                  >
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      {item.value}%
                    </span>
                  </motion.div>
                </div>

                <span className="mt-3 text-center text-[11px] font-medium text-slate-400">
                  {item.month}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
          <span>Monthly performance index</span>

          <span className="flex items-center gap-1.5 font-medium text-emerald-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Revenue trend
          </span>
        </div>
      </div>
    </Section>
  );
};

const RevenueBreakdown = () => {
  const reducedMotion = useReducedMotion();
  const breakdown = [
    {
      title: "Turf Bookings",
      amount: "৳4,92,000",
      percentage: 84,
      color: "bg-emerald-500",
    },
    {
      title: "Platform Commission",
      amount: "৳92,500",
      percentage: 16,
      color: "bg-blue-500",
    },
  ];

  return (
    <Section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <WalletCards size={20} />
        </div>

        <div>
          <h2 className="font-bold text-slate-900">
            Revenue Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Revenue distribution overview
          </p>
        </div>
      </div>

      <div className="mt-7 space-y-7">
        {breakdown.map((item) => (
          <div key={item.title}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-600">
                {item.title}
              </span>

              <span className="text-sm font-bold text-slate-900">
                {item.amount}
              </span>
            </div>

            <div
              className="h-2.5 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-label={item.title}
              aria-valuenow={item.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <motion.div
                initial={reducedMotion ? false : { width: "0%" }}
                whileInView={
                  reducedMotion
                    ? undefined
                    : { width: `${item.percentage}%` }
                }
                viewport={{ once: true }}
                transition={{
                  duration: reducedMotion ? 0 : 0.9,
                  ease: "easeOut",
                }}
                className={`h-full rounded-full ${item.color}`}
              />
            </div>

            <p className="mt-2 text-right text-xs font-medium text-slate-400">
              {item.percentage}%
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl bg-slate-50 p-4">
        <p className="text-xs leading-5 text-slate-500">
          These figures represent illustrative revenue distribution.
          Actual platform earnings depend on verified transactions
          and the configured commission model.
        </p>
      </div>
    </Section>
  );
};

const RecentRevenue = () => {
  return (
    <Section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Receipt size={20} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Recent Revenue
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Latest transaction records
            </p>
          </div>
        </div>

        <Link
          to="/admin-dashboard/bookings"
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 transition hover:text-emerald-700"
        >
          View all
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="mt-5 divide-y divide-slate-100">
        {recentRevenue.map((item) => (
          <div
            key={`${item.name}-${item.date}`}
            className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                <CalendarCheck size={18} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {item.name}
                </p>

                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <Clock3 size={12} />
                  {item.date}
                </p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-bold text-slate-900">
                {item.amount}
              </p>

              <span className="mt-1 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
};

const AdminRevenue = () => {
  return (
    <div className="min-h-full space-y-6 pb-8">
      {/* Header */}
      <Section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            FINANCIAL OVERVIEW
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Revenue
          </h1>

          <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-500">
            Monitor Khelaro's revenue, booking performance and
            platform earnings.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm">
          <CalendarDays size={16} className="text-emerald-600" />
          Financial year 2026
        </div>
      </Section>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard
            key={stat.title}
            stat={stat}
            index={index}
          />
        ))}
      </div>

      {/* Chart */}
      <RevenueChart />

      {/* Revenue Details */}
      <div className="grid gap-5 lg:grid-cols-2">
        <RevenueBreakdown />
        <RecentRevenue />
      </div>

      {/* Financial Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="mt-0.5 shrink-0 text-amber-600">
          <Clock3 size={17} />
        </div>

        <div>
          <p className="text-sm font-semibold text-amber-900">
            Demo financial data
          </p>

          <p className="mt-1 text-xs leading-5 text-amber-800/80">
            Revenue figures, chart values and transaction records
            are currently static examples. Connect verified payment
            and booking records before using this dashboard for
            actual financial reporting.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminRevenue;
