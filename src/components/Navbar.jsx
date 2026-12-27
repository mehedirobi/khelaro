import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  UserRound,
  Heart,
  LogOut,
  Users,
  CalendarDays,
  Wallet,
  MapPin,
} from "lucide-react";
import useAuth from "../hooks/useAuth";
import Logo from "./Logo";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Turfs", to: "/turfs" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const dashboardPaths = {
  admin: "/admin-dashboard",
  owner: "/owner-dashboard",
  customer: "/dashboard",
};

const adminLinks = [
  { label: "Manage Users", to: "/admin/users", icon: Users },
  { label: "Manage Turfs", to: "/admin/turfs", icon: MapPin },
  { label: "Bookings", to: "/admin/bookings", icon: CalendarDays },
  { label: "Revenue", to: "/admin/revenue", icon: Wallet },
];

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";

const primaryButtonClass = `inline-flex items-center justify-center rounded-full
  bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white
  shadow-sm transition-colors duration-200 hover:bg-[#14532d]
  motion-reduce:transition-none ${focusClass}`;

const accountLinkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium
   transition-colors duration-200 motion-reduce:transition-none ${focusClass} ${
     isActive
       ? "bg-green-50 text-green-800"
       : "text-slate-700 hover:bg-green-50 hover:text-green-800"
   }`;

function DesktopNav({ reduceMotion }) {
  return (
    <LayoutGroup id="khelaro-nav">
      <nav
        aria-label="Main navigation"
        className="hidden items-center gap-1 rounded-full border border-white/80
          bg-slate-100/75 p-1.5 shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)]
          lg:flex"
      >
        {navLinks.map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `relative rounded-full px-5 py-2.5 text-sm font-semibold
               tracking-[-0.01em] transition-colors duration-200
               motion-reduce:transition-none ${focusClass} ${
                 isActive
                   ? "text-white"
                   : "text-slate-600 hover:text-green-800"
               }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="active-pill"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full
                      bg-[#166534] shadow-[0_2px_6px_rgba(22,101,52,0.22)]"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 34 }
                    }
                  />
                )}
                <span className="relative">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </LayoutGroup>
  );
}

function AccountLinks({ role, onNavigate, onLogout, pending, error }) {
  const dashboardPath = dashboardPaths[role] || dashboardPaths.customer;
  const profilePath =
    role === "owner" ? "/owner-dashboard/profile" : "/dashboard/profile";

  const links = [
    { label: "Dashboard", to: dashboardPath, icon: LayoutDashboard },
    ...(role === "admin"
      ? adminLinks
      : [{ label: "My Profile", to: profilePath, icon: UserRound }]),
    ...(role === "customer"
      ? [{ label: "Wishlist", to: "/dashboard/wishlist", icon: Heart }]
      : []),
  ];

  return (
    <>
      {links.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === dashboardPath}
          onClick={onNavigate}
          className={accountLinkClass}
        >
          <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
          {label}
        </NavLink>
      ))}

      <div className="my-2 border-t border-slate-200/80" />

      <button
        type="button"
        onClick={onLogout}
        disabled={pending}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5
          text-left text-sm font-medium text-red-700 transition-colors
          hover:bg-red-50 disabled:cursor-wait disabled:opacity-60
          motion-reduce:transition-none ${focusClass}`}
      >
        <LogOut size={18} aria-hidden="true" />
        {pending ? "Logging out..." : "Logout"}
      </button>

      {error && (
        <p role="alert" className="px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </>
  );
}

function Navbar() {
  const { currentUser, loading, logout } = useAuth();
  const { pathname, search } = useLocation();
  const reduceMotion = useReducedMotion();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const profileRef = useRef(null);
  const mobileRef = useRef(null);
  const profileButtonRef = useRef(null);
  const mobileButtonRef = useRef(null);

  const role = currentUser?.role || "customer";
  const displayName =
    currentUser?.displayName || currentUser?.name || "Account";

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
    setLogoutError("");
  };

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setLogoutError("");
  }, [pathname, search]);

  useEffect(() => {
    if (!mobileOpen && !profileOpen) return;

    const handlePointerDown = (event) => {
      if (!profileRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
      if (!mobileRef.current?.contains(event.target)) {
        setMobileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (profileOpen) profileButtonRef.current?.focus();
      if (mobileOpen) mobileButtonRef.current?.focus();
      setProfileOpen(false);
      setMobileOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, profileOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const handleBreakpoint = () => {
      if (desktop.matches) setMobileOpen(false);
      else setProfileOpen(false);
    };
    desktop.addEventListener("change", handleBreakpoint);
    return () => desktop.removeEventListener("change", handleBreakpoint);
  }, []);

  const handleLogout = async () => {
    if (logoutPending) return;
    setLogoutPending(true);
    setLogoutError("");
    try {
      await logout();
      closeMenus();
    } catch {
      setLogoutError("Logout failed. Please try again.");
    } finally {
      setLogoutPending(false);
    }
  };

  const accountLinks = (
    <AccountLinks
      role={role}
      onNavigate={closeMenus}
      onLogout={handleLogout}
      pending={logoutPending}
      error={logoutError}
    />
  );

  const panelMotion = {
    initial: reduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 },
    transition: { duration: reduceMotion ? 0 : 0.18, ease: "easeOut" },
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/70
      bg-white/85 shadow-[0_2px_16px_rgba(15,23,42,0.04)] backdrop-blur-xl">
      <div className="relative mx-auto flex min-h-[76px] max-w-7xl items-center
        justify-between gap-4 px-4 sm:px-6 lg:grid
        lg:grid-cols-[1fr_auto_1fr] lg:px-8">
        <div className="justify-self-start">
          <Logo />
        </div>

        <DesktopNav reduceMotion={reduceMotion} />

        <div className="hidden items-center justify-self-end gap-2 lg:flex">
          {!loading &&
            (currentUser ? (
              <div
                ref={profileRef}
                className="relative"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setProfileOpen(false);
                  }
                }}
              >
                <button
                  ref={profileButtonRef}
                  type="button"
                  aria-expanded={profileOpen}
                  aria-controls="desktop-account-menu"
                  onClick={() => setProfileOpen((open) => !open)}
                  className={`flex items-center gap-2 rounded-full border
                    border-slate-200/80 bg-white/80 py-1.5 pl-1.5 pr-3
                    text-sm font-semibold text-slate-800 shadow-sm
                    transition-colors hover:border-green-300 ${focusClass}`}
                >
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt=""
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-800">
                      <UserRound size={17} aria-hidden="true" />
                    </span>
                  )}
                  <span className="max-w-32 truncate">{displayName}</span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`transition-transform duration-200 motion-reduce:transition-none ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      {...panelMotion}
                      id="desktop-account-menu"
                      className="absolute right-0 top-full mt-3 w-60 origin-top-right
                        rounded-2xl border border-white/90 bg-white/95 p-2
                        shadow-xl shadow-slate-900/10 backdrop-blur-xl"
                    >
                      <div className="mb-1 border-b border-slate-100 px-3 py-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {displayName}
                        </p>
                        <p className="text-xs capitalize text-slate-500">{role}</p>
                      </div>
                      {accountLinks}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`rounded-full px-4 py-2.5 text-sm font-semibold
                    text-slate-700 transition-colors hover:text-green-800 ${focusClass}`}
                >
                  Login
                </Link>
                <Link to="/register" className={primaryButtonClass}>
                  Register
                </Link>
              </>
            ))}
        </div>

        <div
          ref={mobileRef}
          className="lg:hidden"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setMobileOpen(false);
            }
          }}
        >
          <button
            ref={mobileButtonRef}
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl
              border border-slate-200 bg-white/80 text-slate-800 shadow-sm
              transition-colors hover:bg-green-50 ${focusClass}`}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <AnimatePresence>
            {mobileOpen && (
              <motion.nav
                {...panelMotion}
                id="mobile-navigation"
                aria-label="Mobile navigation"
                className="absolute left-4 right-4 top-full mt-2 max-h-[75vh]
                  origin-top overflow-y-auto rounded-2xl border border-white/90
                  bg-white/95 p-3 shadow-xl shadow-slate-900/10 backdrop-blur-xl
                  sm:left-6 sm:right-6"
              >
                <div className="flex flex-col gap-1">
                  {navLinks.map(({ label, to }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={to === "/"}
                      onClick={closeMenus}
                      className={({ isActive }) =>
                        `rounded-xl px-4 py-3 text-sm font-semibold
                         transition-colors motion-reduce:transition-none ${focusClass} ${
                           isActive
                             ? "bg-[#166534] text-white"
                             : "text-slate-700 hover:bg-green-50"
                         }`
                      }
                    >
                      {label}
                    </NavLink>
                  ))}
                </div>

                {!loading && (
                  <div className="mt-3 border-t border-slate-200 pt-3">
                    {currentUser ? (
                      <>
                        <div className="px-3 pb-2">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {displayName}
                          </p>
                          <p className="text-xs capitalize text-slate-500">{role}</p>
                        </div>
                        {accountLinks}
                      </>
                    ) : (
                      <div className="flex gap-2">
                        <Link
                          to="/login"
                          onClick={closeMenus}
                          className={`flex flex-1 items-center justify-center rounded-full
                            border border-slate-200 px-3 py-3 text-sm font-semibold
                            text-slate-700 ${focusClass}`}
                        >
                          Login
                        </Link>
                        <Link
                          to="/register"
                          onClick={closeMenus}
                          className={`flex-1 ${primaryButtonClass}`}
                        >
                          Register
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

export default Navbar;