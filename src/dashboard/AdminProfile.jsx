
import { useContext, useMemo, useState } from "react";
import {
  Mail,
  ShieldCheck,
  UserCircle,
  CalendarDays,
  LockKeyhole,
  CheckCircle2,
  Shield,
  Fingerprint,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
} from "framer-motion";

import AuthContext from "../contexts/AuthContext";

const getSavedUser = () => {
  try {
    if (typeof window === "undefined") return null;

    const savedUser = localStorage.getItem("khelaro-user");

    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    console.error("Unable to read saved user:", error);
    return null;
  }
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

const Reveal = ({
  children,
  className = "",
  delay = 0,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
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
    </motion.div>
  );
};

const InfoCard = ({
  icon: Icon,
  label,
  value,
  iconClassName = "bg-slate-100 text-slate-600",
  valueClassName = "text-slate-900",
  breakAll = false,
}) => {
  return (
    <div className="group flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:border-emerald-200 hover:bg-emerald-50/30">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${iconClassName}`}
      >
        <Icon size={19} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-400">
          {label}
        </p>

        <p
          className={`mt-1 text-sm font-semibold ${valueClassName} ${
            breakAll ? "break-all" : "break-words"
          }`}
        >
          {value || "Not available"}
        </p>
      </div>
    </div>
  );
};

const AdminProfile = () => {
  const { currentUser } = useContext(AuthContext);

  const [imageError, setImageError] = useState(false);

  const userData = useMemo(
    () => getSavedUser(),
    []
  );

  const name =
    currentUser?.displayName ||
    userData?.name ||
    currentUser?.email?.split("@")[0] ||
    userData?.email?.split("@")[0] ||
    "Admin";

  const email =
    currentUser?.email ||
    userData?.email ||
    "";

  const photo =
    currentUser?.photoURL ||
    userData?.photoURL ||
    userData?.photo ||
    "";

  const role = userData?.role || "admin";

  const initial = name.trim().charAt(0).toUpperCase() || "A";

  const accountStatus = userData?.status || "Active";

  const isActive =
    accountStatus.toLowerCase() === "active";

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      {/* Page Header */}
      <Reveal>
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
            <ShieldCheck size={15} />
            ADMINISTRATION
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Profile
          </h1>

          <p className="mt-1.5 text-sm leading-6 text-slate-500">
            View your administrator account and personal information.
          </p>
        </div>
      </Reveal>

      {/* Profile Card */}
      <Reveal delay={0.05}>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Profile Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 px-5 py-8 sm:px-8 sm:py-10">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />

            <div className="pointer-events-none absolute -bottom-24 right-1/3 h-56 w-56 rounded-full border-[30px] border-white/5" />

            <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
              {/* Avatar */}
              <div className="relative shrink-0">
                {photo && !imageError ? (
                  <img
                    src={photo}
                    alt={`${name}'s profile`}
                    onError={() => setImageError(true)}
                    referrerPolicy="no-referrer"
                    className="h-24 w-24 rounded-full border-4 border-white/90 object-cover shadow-xl sm:h-28 sm:w-28"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/90 bg-white text-3xl font-bold text-emerald-700 shadow-xl sm:h-28 sm:w-28">
                    {initial}
                  </div>
                )}

                <span
                  className={`absolute bottom-1 right-1 h-5 w-5 rounded-full border-[3px] border-emerald-600 ${
                    isActive ? "bg-green-400" : "bg-slate-400"
                  }`}
                />
              </div>

              {/* User Info */}
              <div className="min-w-0 text-center text-white sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                    {name}
                  </h2>

                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
                    <ShieldCheck size={12} />
                    Verified Role
                  </span>
                </div>

                <p className="mt-2 flex items-center justify-center gap-2 break-all text-sm text-emerald-50 sm:justify-start">
                  <Mail size={15} className="shrink-0" />
                  {email || "No email available"}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-700">
                    <Shield size={13} />
                    Administrator
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white">
                    <CheckCircle2 size={13} />
                    {accountStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="p-5 sm:p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Account Information
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Your registered account details.
                </p>
              </div>

              <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
                <LockKeyhole size={13} />
                Read only
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <InfoCard
                icon={UserCircle}
                label="Full Name"
                value={name}
                iconClassName="bg-emerald-50 text-emerald-600"
              />

              <InfoCard
                icon={Mail}
                label="Email Address"
                value={email}
                iconClassName="bg-blue-50 text-blue-600"
                breakAll
              />

              <InfoCard
                icon={ShieldCheck}
                label="Account Role"
                value={role}
                iconClassName="bg-violet-50 text-violet-600"
                valueClassName="capitalize text-slate-900"
              />

              <InfoCard
                icon={CalendarDays}
                label="Account Status"
                value={accountStatus}
                iconClassName="bg-amber-50 text-amber-600"
                valueClassName={
                  isActive
                    ? "text-emerald-600"
                    : "text-slate-700"
                }
              />
            </div>
          </div>
        </div>
      </Reveal>

      {/* Account Security */}
      <Reveal delay={0.1}>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Fingerprint size={21} />
            </div>

            <div className="min-w-0">
              <h3 className="font-bold text-slate-900">
                Account Security
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Your administrator account is connected to Firebase
                Authentication.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-600">
                <ShieldCheck size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Authentication Provider
                </p>

                <p className="mt-0.5 text-xs text-slate-500">
                  Firebase Authentication
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={13} />
              Connected
            </span>
          </div>
        </div>
      </Reveal>
    </div>
  );
};

export default AdminProfile;
