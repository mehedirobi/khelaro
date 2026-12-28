
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  Clock3,
  MapPin,
  Plus,
  Trophy,
  Activity,
  Sparkles,
} from "lucide-react";

const stats = [
  {
    label: "Total Turfs",
    description: "Manage your sports venues",
    icon: MapPin,
    href: "/owner-dashboard/turfs",
    color: "emerald",
  },
  {
    label: "Total Bookings",
    description: "Monitor all reservations",
    icon: CalendarDays,
    href: "/owner-dashboard/bookings",
    color: "blue",
  },
  {
    label: "Pending Requests",
    description: "Bookings awaiting action",
    icon: Clock3,
    href: "/owner-dashboard/bookings",
    color: "amber",
  },
  {
    label: "Total Earnings",
    description: "Track your business revenue",
    icon: CircleDollarSign,
    href: "/owner-dashboard/earnings",
    color: "violet",
  },
];

const quickActions = [
  {
    title: "Manage Turfs",
    description:
      "Add new venues, update details and manage availability.",
    icon: MapPin,
    href: "/owner-dashboard/turfs",
    label: "Manage venues",
  },
  {
    title: "Manage Bookings",
    description:
      "Review reservations and handle customer requests.",
    icon: CalendarDays,
    href: "/owner-dashboard/bookings",
    label: "View reservations",
  },
  {
    title: "View Earnings",
    description:
      "Monitor your revenue and review booking payments.",
    icon: ChartNoAxesCombined,
    href: "/owner-dashboard/earnings",
    label: "View revenue",
  },
];

const cardColors = {
  emerald: {
    icon: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    hover: "group-hover:border-emerald-200",
    arrow: "group-hover:text-emerald-600",
  },
  blue: {
    icon: "bg-blue-50 text-blue-700 ring-blue-100",
    hover: "group-hover:border-blue-200",
    arrow: "group-hover:text-blue-600",
  },
  amber: {
    icon: "bg-amber-50 text-amber-700 ring-amber-100",
    hover: "group-hover:border-amber-200",
    arrow: "group-hover:text-amber-600",
  },
  violet: {
    icon: "bg-violet-50 text-violet-700 ring-violet-100",
    hover: "group-hover:border-violet-200",
    arrow: "group-hover:text-violet-600",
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

const Section = ({ children, className = "", delay = 0 }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: revealVariants.hidden,
        visible: {
          ...revealVariants.visible,
          transition: {
            ...revealVariants.visible.transition,
            delay: shouldReduceMotion ? 0 : delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

const OwnerDashboard = () => {
  return (
    <main className="min-w-0 space-y-8 bg-slate-50/70 p-4 sm:space-y-10 sm:p-6 lg:p-8">
      {/* Page Header */}
      <Section>
        <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-40 size-48 rounded-full bg-teal-100/50 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-700">
                <Sparkles size={14} />
                OWNER WORKSPACE
              </div>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Owner Dashboard
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                Manage your sports venues, organize bookings
                and monitor your business performance from
                one place.
              </p>
            </div>

            <Link
              to="/owner-dashboard/turfs"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/15 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              <Plus size={19} />
              Manage Turfs
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </Section>

      {/* Business Overview */}
      <Section delay={0.05}>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Business Overview
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              A quick overview of your venue management activities.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
            <Activity size={14} />
            Overview
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(
            ({ label, description, icon: Icon, href, color }, index) => {
              const styles = cardColors[color];

              return (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: -16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    to={href}
                    className={`group flex h-full min-h-52 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${styles.hover}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex size-12 items-center justify-center rounded-xl ring-1 ${styles.icon}`}
                      >
                        <Icon size={22} strokeWidth={1.9} />
                      </div>

                      <ArrowRight
                        size={19}
                        className={`text-slate-400 transition-all duration-300 group-hover:translate-x-1 ${styles.arrow}`}
                      />
                    </div>

                    <div className="mt-auto pt-6">
                      <h3 className="text-base font-bold text-slate-900">
                        {label}
                      </h3>

                      <p className="mt-1.5 text-sm leading-6 text-slate-600">
                        {description}
                      </p>

                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                        View details
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            }
          )}
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-500">
          Live business statistics will appear here once
          your dashboard is connected to the backend.
        </p>
      </Section>

      {/* Quick Actions */}
      <Section delay={0.08}>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Quick Actions
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-600">
            Access your most frequently used management tools.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {quickActions.map(
            ({ title, description, icon: Icon, href, label }, index) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: -16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  to={href}
                  className="group flex h-full min-h-52 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg sm:p-6"
                >
                  <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 transition duration-300 group-hover:bg-emerald-600 group-hover:text-white">
                    <Icon size={22} strokeWidth={1.9} />
                  </div>

                  <div className="mt-5 flex flex-1 flex-col">
                    <h3 className="text-base font-bold text-slate-900">
                      {title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {description}
                    </p>

                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold text-emerald-700">
                      {label}
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              </motion.div>
            )
          )}
        </div>
      </Section>

      {/* Booking Activity */}
      <Section delay={0.1}>
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ChartNoAxesCombined size={21} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Booking Activity
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Your booking management overview
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center px-5 py-10 text-center sm:px-8 sm:py-14">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Trophy size={29} strokeWidth={1.7} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              Your activity will appear here
            </h3>

            <p className="mt-2 max-w-md text-sm leading-7 text-slate-600">
              Recent reservations, booking trends and revenue
              insights will be available once your dashboard
              is connected to live booking data.
            </p>

            <Link
              to="/owner-dashboard/bookings"
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition duration-300 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              View Bookings
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </Section>
    </main>
  );
};

export default OwnerDashboard;
