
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
  LogOut,
  Users,
  CalendarDays,
  Wallet,
  MapPin,
  ArrowUpRight,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import Logo from "./Logo";

// ---------------------------------------------
// Navigation configuration
// ---------------------------------------------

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
  "focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-green-600 focus-visible:ring-offset-2";

// ---------------------------------------------
// Shared styles
// ---------------------------------------------

const primaryButtonClass = `
  inline-flex items-center justify-center gap-2
  rounded-full bg-[#166534] px-5 py-2.5
  text-sm font-semibold text-white
  shadow-[0_3px_10px_rgba(22,101,52,0.15)]
  transition-all duration-200
  hover:-translate-y-0.5 hover:bg-[#14532d]
  hover:shadow-[0_5px_14px_rgba(22,101,52,0.2)]
  active:translate-y-0
  motion-reduce:transform-none motion-reduce:transition-none
  ${focusClass}
`;

const accountLinkClass = ({ isActive }) => `
  group flex w-full items-center gap-3
  rounded-xl px-3 py-2.5
  text-sm font-medium
  transition-colors duration-200
  motion-reduce:transition-none
  ${
    isActive
      ? "bg-green-50 text-green-800"
      : "text-slate-600 hover:bg-slate-50 hover:text-green-800"
  }
  ${focusClass}
`;

// ---------------------------------------------
// Animation configuration
// ---------------------------------------------

const getPanelMotion = (reduceMotion) => ({
  initial: reduceMotion
    ? false
    : {
        opacity: 0,
        y: -8,
        scale: 0.97,
      },

  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
  },

  exit: reduceMotion
    ? { opacity: 0 }
    : {
        opacity: 0,
        y: -5,
        scale: 0.98,
      },

  transition: reduceMotion
    ? { duration: 0 }
    : {
        type: "spring",
        stiffness: 420,
        damping: 32,
        mass: 0.8,
      },
});

// ---------------------------------------------
// Desktop navigation
// ---------------------------------------------

function DesktopNav({ links, reduceMotion }) {
  return (
    <LayoutGroup id="khelaro-navigation">
      <nav
        aria-label="Main navigation"
        className="
          hidden lg:flex items-center gap-1
          rounded-full border border-slate-200/70
          bg-slate-100/70 p-1.5
          shadow-[inset_0_1px_3px_rgba(15,23,42,0.04)]
        "
      >
        {links.map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `
              relative isolate rounded-full
              px-4 xl:px-5 py-2.5
              text-[13px] xl:text-sm font-semibold
              tracking-[-0.01em]
              transition-colors duration-200
              motion-reduce:transition-none
              ${
                isActive
                  ? "text-white"
                  : "text-slate-600 hover:text-green-800"
              }
              ${focusClass}
            `}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="khelaro-active-pill"
                    aria-hidden="true"
                    className="
                      absolute inset-0 -z-10
                      rounded-full bg-[#166534]
                      shadow-[0_2px_8px_rgba(22,101,52,0.2)]
                    "
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            stiffness: 450,
                            damping: 38,
                          }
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

// ---------------------------------------------
// Account dropdown links
// Only My Profile and Logout
// ---------------------------------------------

function AccountLinks({
  role,
  onNavigate,
  onLogout,
  pending,
  error,
}) {
  const profilePath =
    role === "admin"
      ? "/admin-dashboard/profile"
      : role === "owner"
        ? "/owner-dashboard/profile"
        : "/dashboard/profile";

  return (
    <div className="space-y-1">
      <NavLink
        to={profilePath}
        onClick={onNavigate}
        className={accountLinkClass}
      >
        <span
          className="
            flex h-8 w-8 shrink-0 items-center justify-center
            rounded-lg bg-slate-100 text-slate-600
            transition-colors group-hover:bg-green-100
            group-hover:text-green-800
          "
        >
          <UserRound size={17} strokeWidth={1.8} />
        </span>

        <span className="flex-1">My Profile</span>

        <ArrowUpRight
          size={15}
          className="text-slate-400 opacity-0 transition-all
            group-hover:translate-x-0.5 group-hover:opacity-100"
        />
      </NavLink>

      <div className="my-2 border-t border-slate-100" />

      <button
        type="button"
        onClick={onLogout}
        disabled={pending}
        className="
          group flex w-full items-center gap-3
          rounded-xl px-3 py-2.5
          text-left text-sm font-medium
          text-red-600
          transition-colors duration-200
          hover:bg-red-50
          disabled:cursor-wait disabled:opacity-60
          motion-reduce:transition-none
          ${focusClass}
        "
      >
        <span
          className="
            flex h-8 w-8 shrink-0 items-center justify-center
            rounded-lg bg-red-50 text-red-500
            transition-colors group-hover:bg-red-100
          "
        >
          <LogOut size={17} strokeWidth={1.8} />
        </span>

        <span className="flex-1">
          {pending ? "Logging out..." : "Logout"}
        </span>
      </button>

      {error && (
        <p
          role="alert"
          className="px-3 pt-1 text-xs leading-relaxed text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------
// Profile dropdown
// ---------------------------------------------

function ProfileDropdown({
  currentUser,
  displayName,
  role,
  profileOpen,
  setProfileOpen,
  profileRef,
  profileButtonRef,
  panelMotion,
  onNavigate,
  onLogout,
  pending,
  error,
}) {
  const photoURL = currentUser?.photoURL;

  return (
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
        aria-label="Open profile menu"
        aria-expanded={profileOpen}
        aria-haspopup="true"
        aria-controls="desktop-account-menu"
        onClick={() => setProfileOpen((open) => !open)}
        className={`
          group flex items-center gap-2.5
          rounded-full border
          ${profileOpen
            ? "border-green-300 bg-green-50/70"
            : "border-slate-200/80 bg-white hover:border-green-300 hover:bg-green-50/40"
          }
          py-1.5 pl-1.5 pr-3
          text-sm font-semibold text-slate-800
          shadow-sm
          transition-all duration-200
          motion-reduce:transition-none
          ${focusClass}
        `}
      >
        {photoURL ? (
          <img
            src={photoURL}
            alt=""
            loading="lazy"
            className="
              h-9 w-9 rounded-full object-cover
              ring-2 ring-white
              shadow-sm
            "
          />
        ) : (
          <span
            className="
              flex h-9 w-9 items-center justify-center
              rounded-full bg-green-100
              text-green-800 ring-2 ring-white
            "
          >
            <UserRound size={18} strokeWidth={1.8} />
          </span>
        )}

        <span className="hidden max-w-32 truncate sm:block">
          {displayName}
        </span>

        <ChevronDown
          size={16}
          strokeWidth={2}
          className={`
            text-slate-400
            transition-transform duration-300
            motion-reduce:transition-none
            ${profileOpen ? "rotate-180 text-green-700" : ""}
          `}
        />
      </button>

      <AnimatePresence>
        {profileOpen && (
          <motion.div
            {...panelMotion}
            id="desktop-account-menu"
            role="menu"
            className="
              absolute right-0 top-full z-50
              mt-3 w-[260px]
              origin-top-right
              overflow-hidden
              rounded-2xl border border-slate-200/80
              bg-white/95 p-2
              shadow-[0_16px_50px_rgba(15,23,42,0.14)]
              backdrop-blur-2xl
            "
          >
            {/* Profile information */}

            <div
              className="
                mb-2 flex items-center gap-3
                rounded-xl bg-slate-50/80
                px-3 py-3
              "
            >
              {photoURL ? (
                <img
                  src={photoURL}
                  alt=""
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <span
                  className="
                    flex h-10 w-10 shrink-0 items-center justify-center
                    rounded-full bg-green-100 text-green-800
                  "
                >
                  <UserRound size={19} />
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {displayName}
                </p>

                <p className="mt-0.5 text-xs font-medium capitalize text-slate-500">
                  {role}
                </p>
              </div>
            </div>

            <AccountLinks
              role={role}
              onNavigate={onNavigate}
              onLogout={onLogout}
              pending={pending}
              error={error}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------
// Main Navbar
// ---------------------------------------------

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
    currentUser?.displayName ||
    currentUser?.name ||
    currentUser?.email?.split("@")[0] ||
    "Account";

  const dashboardPath =
    dashboardPaths[role] || dashboardPaths.customer;

  const dashboardLink = currentUser
    ? [{ label: "Dashboard", to: dashboardPath, icon: LayoutDashboard }]
    : [];

  const desktopLinks = [
    ...navLinks,
    ...dashboardLink,
  ];

  const mobileLinks = desktopLinks;

  const panelMotion = getPanelMotion(reduceMotion);

  // -------------------------------------------
  // Close menus
  // -------------------------------------------

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
    setLogoutError("");
  };

  // -------------------------------------------
  // Close menus on route change
  // -------------------------------------------

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setLogoutError("");
  }, [pathname, search]);

  // -------------------------------------------
  // Outside click + Escape handling
  // -------------------------------------------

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

      if (profileOpen) {
        setProfileOpen(false);
        profileButtonRef.current?.focus();
      }

      if (mobileOpen) {
        setMobileOpen(false);
        mobileButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, profileOpen]);

  // -------------------------------------------
  // Responsive breakpoint handling
  // -------------------------------------------

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");

    const handleBreakpoint = () => {
      setMobileOpen(false);
      setProfileOpen(false);
    };

    desktop.addEventListener("change", handleBreakpoint);

    return () => {
      desktop.removeEventListener("change", handleBreakpoint);
    };
  }, []);

  // -------------------------------------------
  // Logout handler
  // -------------------------------------------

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

  // -------------------------------------------
  // Account menu content
  // -------------------------------------------

  const accountLinks = (
    <AccountLinks
      role={role}
      onNavigate={closeMenus}
      onLogout={handleLogout}
      pending={logoutPending}
      error={logoutError}
    />
  );

  // -------------------------------------------
  // Render
  // -------------------------------------------

  return (
    <header
      className="
        sticky top-0 z-50
        border-b border-slate-200/60
        bg-white/85
        shadow-[0_2px_16px_rgba(15,23,42,0.035)]
        backdrop-blur-2xl
      "
    >
      <div
        className="
          relative mx-auto flex min-h-[76px]
          max-w-7xl items-center justify-between gap-4
          px-4 sm:px-6
          lg:grid lg:grid-cols-[1fr_auto_1fr]
          lg:px-8
        "
      >
        {/* Logo */}

        <div className="shrink-0 justify-self-start">
          <Logo />
        </div>

        {/* Desktop Navigation */}

        <DesktopNav
          links={desktopLinks}
          reduceMotion={reduceMotion}
        />

        {/* Desktop Right Section */}

        <div
          className="
            hidden items-center justify-self-end gap-3
            lg:flex
          "
        >
          {!loading && (
            currentUser ? (
              <ProfileDropdown
                currentUser={currentUser}
                displayName={displayName}
                role={role}
                profileOpen={profileOpen}
                setProfileOpen={setProfileOpen}
                profileRef={profileRef}
                profileButtonRef={profileButtonRef}
                panelMotion={panelMotion}
                onNavigate={closeMenus}
                onLogout={handleLogout}
                pending={logoutPending}
                error={logoutError}
              />
            ) : (
              <>
                <Link
                  to="/login"
                  className="
                    rounded-full px-4 py-2.5
                    text-sm font-semibold text-slate-700
                    transition-colors hover:text-green-800
                    motion-reduce:transition-none
                    ${focusClass}
                  "
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className={primaryButtonClass}
                >
                  Get Started
                </Link>
              </>
            )
          )}
        </div>

        {/* Mobile Menu Button */}

        <div
          ref={mobileRef}
          className="relative lg:hidden"
        >
          <button
            ref={mobileButtonRef}
            type="button"
            aria-label={
              mobileOpen ? "Close navigation" : "Open navigation"
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="
              flex h-11 w-11 items-center justify-center
              rounded-xl border border-slate-200
              bg-white text-slate-700 shadow-sm
              transition-all duration-200
              hover:border-green-300 hover:bg-green-50
              hover:text-green-800
              active:scale-95
              motion-reduce:transition-none
              ${focusClass}
            "
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "close" : "menu"}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, rotate: -45, scale: 0.8 }
                }
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotate: 45, scale: 0.8 }
                }
                transition={{ duration: reduceMotion ? 0 : 0.15 }}
                className="flex"
              >
                {mobileOpen ? <X size={21} /> : <Menu size={21} />}
              </motion.span>
            </AnimatePresence>
          </button>

          {/* Mobile Navigation */}

          <AnimatePresence>
            {mobileOpen && (
              <motion.nav
                {...panelMotion}
                id="mobile-navigation"
                aria-label="Mobile navigation"
                className="
                  absolute right-0 top-full z-50
                  mt-3 w-[min(340px,calc(100vw-2rem))]
                  max-h-[calc(100dvh-100px)]
                  overflow-y-auto overscroll-contain
                  rounded-2xl border border-slate-200/80
                  bg-white/95 p-3
                  shadow-[0_16px_50px_rgba(15,23,42,0.14)]
                  backdrop-blur-2xl
                  sm:w-[360px]
                "
              >
                {/* Navigation Links */}

                <div className="space-y-1">
                  {mobileLinks.map(({ label, to, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={to === "/"}
                      onClick={closeMenus}
                      className={({ isActive }) => `
                        flex items-center gap-3
                        rounded-xl px-4 py-3
                        text-sm font-semibold
                        transition-colors duration-200
                        motion-reduce:transition-none
                        ${
                          isActive
                            ? "bg-green-50 text-green-800"
                            : "text-slate-600 hover:bg-slate-50 hover:text-green-800"
                        }
                        ${focusClass}
                      `}
                    >
                      {Icon && (
                        <Icon
                          size={18}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      )}

                      {label}
                    </NavLink>
                  ))}
                </div>

                {/* Mobile Account Section */}

                {!loading && (
                  <div className="mt-3 border-t border-slate-200 pt-3">
                    {currentUser ? (
                      <>
                        {/* User Information */}

                        <div
                          className="
                            mb-2 flex items-center gap-3
                            rounded-xl bg-slate-50
                            px-3 py-3
                          "
                        >
                          {currentUser.photoURL ? (
                            <img
                              src={currentUser.photoURL}
                              alt=""
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <span
                              className="
                                flex h-10 w-10 shrink-0
                                items-center justify-center
                                rounded-full bg-green-100
                                text-green-800
                              "
                            >
                              <UserRound size={19} />
                            </span>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {displayName}
                            </p>

                            <p className="mt-0.5 text-xs capitalize text-slate-500">
                              {role}
                            </p>
                          </div>
                        </div>

                        {accountLinks}
                      </>
                    ) : (
                      <div className="flex gap-2">
                        <Link
                          to="/login"
                          onClick={closeMenus}
                          className="
                            flex flex-1 items-center justify-center
                            rounded-full border border-slate-200
                            px-3 py-3 text-sm font-semibold
                            text-slate-700 transition-colors
                            hover:bg-slate-50
                            motion-reduce:transition-none
                            ${focusClass}
                          "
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
