
import { useMemo, useState } from "react";

import {
  Search,
  UserRound,
  UserX,
  Eye,
  ShieldCheck,
  Users,
  UserCheck,
  X,
  UserRoundCheck,
  CalendarDays,
  Filter,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

const initialUsers = [
  {
    id: 1,
    name: "Mehedi Hasan",
    email: "mehedi@example.com",
    joined: "12 Aug 2026",
    bookings: 12,
    status: "Active",
  },
  {
    id: 2,
    name: "Rakib Ahmed",
    email: "rakib@example.com",
    joined: "10 Aug 2026",
    bookings: 8,
    status: "Active",
  },
  {
    id: 3,
    name: "Siam Rahman",
    email: "siam@example.com",
    joined: "05 Aug 2026",
    bookings: 5,
    status: "Active",
  },
  {
    id: 4,
    name: "Nafis Islam",
    email: "nafis@example.com",
    joined: "02 Aug 2026",
    bookings: 3,
    status: "Blocked",
  },
];

const ease = [0.22, 1, 0.36, 1];

const filters = [
  {
    label: "All Users",
    value: "All",
  },
  {
    label: "Active",
    value: "Active",
  },
  {
    label: "Blocked",
    value: "Blocked",
  },
];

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

const getInitials = (name = "") => {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U"
  );
};

const AdminUsers = () => {
  const reducedMotion = useReducedMotion();

  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === "All" ||
        user.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [users, search, activeFilter]);

  const stats = useMemo(() => {
    const total = users.length;

    const active = users.filter(
      (user) => user.status === "Active"
    ).length;

    const blocked = users.filter(
      (user) => user.status === "Blocked"
    ).length;

    const totalBookings = users.reduce(
      (sum, user) => sum + Number(user.bookings || 0),
      0
    );

    return {
      total,
      active,
      blocked,
      totalBookings,
    };
  }, [users]);

  const handleToggleStatus = (user) => {
    const isBlocked = user.status === "Blocked";

    const nextStatus = isBlocked ? "Active" : "Blocked";

    const confirmed = window.confirm(
      `${isBlocked ? "Unblock" : "Block"} ${user.name}?`
    );

    if (!confirmed) return;

    setUsers((previousUsers) =>
      previousUsers.map((item) =>
        item.id === user.id
          ? {
              ...item,
              status: nextStatus,
            }
          : item
      )
    );

    if (selectedUser?.id === user.id) {
      setSelectedUser((previous) => ({
        ...previous,
        status: nextStatus,
      }));
    }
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
                User Management
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Users
            </h1>

            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500">
              Manage customer accounts, monitor activity and maintain your Khelaro community.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
            <Users
              size={16}
              className="text-emerald-600"
            />

            <span className="text-xs font-semibold text-slate-600">
              {stats.total} Registered Users
            </span>
          </div>
        </div>
      </Section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats.total.toLocaleString()}
          description="All registered customers"
          icon={Users}
          iconStyle="bg-blue-50 text-blue-600"
          reducedMotion={reducedMotion}
          delay={0}
        />

        <StatCard
          title="Active Users"
          value={stats.active.toLocaleString()}
          description="Currently active accounts"
          icon={UserCheck}
          iconStyle="bg-emerald-50 text-emerald-600"
          reducedMotion={reducedMotion}
          delay={0.06}
        />

        <StatCard
          title="Blocked Users"
          value={stats.blocked.toLocaleString()}
          description="Restricted accounts"
          icon={UserX}
          iconStyle="bg-rose-50 text-rose-600"
          reducedMotion={reducedMotion}
          delay={0.12}
        />

        <StatCard
          title="Total Bookings"
          value={stats.totalBookings.toLocaleString()}
          description="Bookings by listed users"
          icon={CalendarDays}
          iconStyle="bg-violet-50 text-violet-600"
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
                placeholder="Search by name or email..."
                aria-label="Search users by name or email"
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

              {filters.map((filter) => {
                const isActive =
                  activeFilter === filter.value;

                const count =
                  filter.value === "All"
                    ? stats.total
                    : filter.value === "Active"
                      ? stats.active
                      : stats.blocked;

                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() =>
                      setActiveFilter(filter.value)
                    }
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 ${
                      isActive
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/15"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    {filter.label}

                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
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
                {filteredUsers.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-800">
                {stats.total}
              </span>{" "}
              users
            </p>

            {(search || activeFilter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
                className="text-xs font-bold text-emerald-600 transition hover:text-emerald-700"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </Section>

      {/* Users Table */}
      <Section reducedMotion={reducedMotion}>
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">

          {/* Table Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                All Customers
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                View and manage registered customer accounts.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
              <UserRound
                size={15}
                className="text-slate-400"
              />

              <span className="text-xs font-semibold text-slate-600">
                {filteredUsers.length} results
              </span>
            </div>
          </div>

          {/* Responsive Table */}
          {filteredUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">

                <thead>
                  <tr className="bg-slate-50/80">
                    {[
                      "Customer",
                      "Joined Date",
                      "Bookings",
                      "Account Status",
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
                    {filteredUsers.map((user) => {
                      const isBlocked =
                        user.status === "Blocked";

                      return (
                        <motion.tr
                          key={user.id}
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
                          {/* Customer */}
                          <td className="px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-xs font-extrabold text-emerald-700">
                                {getInitials(user.name)}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-slate-800">
                                  {user.name}
                                </p>

                                <p className="mt-1 truncate text-[11px] text-slate-400">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Joined */}
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500 sm:px-6">
                            {user.joined}
                          </td>

                          {/* Bookings */}
                          <td className="px-5 py-4 sm:px-6">
                            <span className="inline-flex min-w-9 items-center justify-center rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700">
                              {user.bookings}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-5 py-4 sm:px-6">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${
                                isBlocked
                                  ? "bg-rose-50 text-rose-700 ring-rose-600/10"
                                  : "bg-emerald-50 text-emerald-700 ring-emerald-600/10"
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />

                              {user.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4 sm:px-6">
                            <div className="flex items-center justify-end gap-1.5">

                              <button
                                type="button"
                                title="View user"
                                aria-label={`View ${user.name}`}
                                onClick={() =>
                                  setSelectedUser(user)
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                              >
                                <Eye size={17} />
                              </button>

                              <button
                                type="button"
                                title={
                                  isBlocked
                                    ? "Unblock user"
                                    : "Block user"
                                }
                                aria-label={
                                  isBlocked
                                    ? `Unblock ${user.name}`
                                    : `Block ${user.name}`
                                }
                                onClick={() =>
                                  handleToggleStatus(user)
                                }
                                className={`flex h-9 w-9 items-center justify-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                                  isBlocked
                                    ? "text-emerald-600 hover:bg-emerald-50"
                                    : "text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                }`}
                              >
                                {isBlocked ? (
                                  <UserRoundCheck size={17} />
                                ) : (
                                  <UserX size={17} />
                                )}
                              </button>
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
                <Search size={24} />
              </div>

              <h3 className="mt-4 text-base font-bold text-slate-800">
                No users found
              </h3>

              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                We couldn't find any users matching your search or selected filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
                className="mt-5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-95"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Table Footer */}
          {filteredUsers.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
              <p className="text-[11px] text-slate-400">
                Showing {filteredUsers.length} customers
              </p>

              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
                <ShieldCheck
                  size={14}
                  className="text-emerald-600"
                />

                Secure user management
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* User Details Modal */}
      <AnimatePresence>
        {selectedUser && (
          <>
            <motion.button
              type="button"
              aria-label="Close user details"
              onClick={() => setSelectedUser(null)}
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
              aria-labelledby="user-modal-title"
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
                      id="user-modal-title"
                      className="text-base font-bold text-slate-900"
                    >
                      User Details
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Customer account information
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    aria-label="Close modal"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    <X size={19} />
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-lg font-extrabold text-emerald-700">
                      {getInitials(selectedUser.name)}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {selectedUser.name}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-500">
                        {selectedUser.email}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          selectedUser.status === "Blocked"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {selectedUser.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 p-4">
                      <p className="text-[11px] text-slate-400">
                        Total Bookings
                      </p>

                      <p className="mt-1 text-xl font-extrabold text-slate-900">
                        {selectedUser.bookings}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-100 p-4">
                      <p className="text-[11px] text-slate-400">
                        Joined Date
                      </p>

                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {selectedUser.joined}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                    <ShieldCheck
                      size={17}
                      className="shrink-0 text-emerald-600"
                    />

                    <p className="text-[11px] leading-relaxed text-emerald-800">
                      This is a demo user profile. Account details are currently using local mock data.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-[0.98]"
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

export default AdminUsers;
