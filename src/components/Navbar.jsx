import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  UserRound,
  Heart,
  LogOut,
  LogIn,
  UserPlus,
  Users,
  CalendarDays,
  Wallet,
  MapPin,
} from "lucide-react";
import  useAuth  from "../hooks/useAuth";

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

function KhelaroLogo() {
  return (
    <Link
      to="/"
      aria-label="Khelaro home"
      className="inline-flex shrink-0 items-center gap-2.5"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500 text-white">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className="h-7 w-7"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="7"
            width="32"
            height="26"
            rx="3"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M20 7v26M4 14h6v12H4m32-12h-6v12h6"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="20"
            cy="20"
            r="4.5"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </span>
      <span className="text-2xl font-extrabold tracking-tight text-slate-900">
        Khelaro<span className="text-green-500">.</span>
      </span>
    </Link>
  );
}

function DesktopNav() {
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const [pill, setPill] = useState(null);
  const [animated, setAnimated] = useState(false);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const updatePill = () => {
      const active = nav.querySelector('[aria-current="page"]');

      if (!active) {
        setPill(null);
        return;
      }

      setPill({
        x: active.offsetLeft,
        y: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
      });
    };

    updatePill();

    // Enable transitions after the initial position is painted.
    const frame = requestAnimationFrame(() => {
      setAnimated(true);
    });

    const observer = new ResizeObserver(updatePill);
    observer.observe(nav);
    nav.querySelectorAll("a").forEach((link) => observer.observe(link));

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pathname]);

  return (
    <nav
      ref={navRef}
      aria-label="Main navigation"
      className="relative isolate hidden items-center gap-1 rounded-full bg-slate-100 p-1 lg:flex"
    >
      {pill && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-0 rounded-full bg-green-500 shadow-sm motion-reduce:transition-none ${
            animated
              ? "transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : ""
          }`}
          style={{
            width: pill.width,
            height: pill.height,
            transform: `translate3d(${pill.x}px, ${pill.y}px, 0)`,
          }}
        />
      )}

      {navLinks.map(({ label, to }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `relative z-10 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-500 ${
              isActive
                ? "text-white"
                : "text-slate-600 hover:text-green-500 focus-visible:outline-green-500"
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

const dropdownLinkClass =
  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-green-50 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-green-500";

function Navbar() {
  const { currentUser, loading, logout } = useAuth();
  const { pathname } = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const profileRef = useRef(null);
  const mobileRef = useRef(null);

  // If your auth context stores role separately, use that value here.
  const role = currentUser?.role || "customer";
  const dashboardPath = dashboardPaths[role] || dashboardPaths.customer;
  const profilePath =
    role === "owner" ? "/owner-dashboard/profile" : "/dashboard/profile";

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
  }, [pathname]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!profileRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
      if (!mobileRef.current?.contains(event.target)) {
        setMobileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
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

  const renderAccountLinks = () => (
    <>
      <NavLink
        to={dashboardPath}
        onClick={closeMenus}
        className={dropdownLinkClass}
      >
        <LayoutDashboard size={18} />
        Dashboard
      </NavLink>

      {role === "admin" ? (
        adminLinks.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={closeMenus}
            className={dropdownLinkClass}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))
      ) : (
        <NavLink
          to={profilePath}
          onClick={closeMenus}
          className={dropdownLinkClass}
        >
          <UserRound size={18} />
          My Profile
        </NavLink>
      )}

      {role === "customer" && (
        <NavLink
          to="/dashboard/wishlist"
          onClick={closeMenus}
          className={dropdownLinkClass}
        >
          <Heart size={18} />
          Wishlist
        </NavLink>
      )}

      <div className="my-1 border-t border-slate-200" />

      <button
        type="button"
        onClick={handleLogout}
        disabled={logoutPending}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
      >
        <LogOut size={18} />
        {logoutPending ? "Logging out..." : "Logout"}
      </button>

      {logoutError && (
        <p role="alert" className="px-3 py-2 text-sm text-red-600">
          {logoutError}
        </p>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-lg">
      <div className="relative mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <KhelaroLogo />

        <DesktopNav />

        <div className="hidden items-center gap-3 lg:flex">
          {!loading &&
            (currentUser ? (
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  aria-expanded={profileOpen}
                  aria-controls="desktop-account-menu"
                  onClick={() => setProfileOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-800 transition-colors hover:border-green-300"
                >
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt=""
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-800">
                      <UserRound size={17} />
                    </span>
                  )}
                  <span className="max-w-32 truncate">{displayName}</span>
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-200 ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div
                    id="desktop-account-menu"
                    className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg"
                  >
                    <div className="mb-1 border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {displayName}
                      </p>
                      <p className="text-xs capitalize text-slate-500">
                        {role}
                      </p>
                    </div>
                    {renderAccountLinks()}
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-green-800"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-green-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-600"
                >
                  Register
                </Link>
              </>
            ))}
        </div>

        <div ref={mobileRef} className="lg:hidden">
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-800 hover:bg-slate-50"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {mobileOpen && (
            <nav
              id="mobile-navigation"
              aria-label="Mobile navigation"
              className="absolute left-4 right-4 top-full mt-2 max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-lg sm:left-6 sm:right-6"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map(({ label, to }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === "/"}
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                        isActive
                          ? "bg-green-500 text-white"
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
                      <p className="px-3 pb-2 text-sm font-semibold text-slate-900">
                        {displayName}
                      </p>
                      {renderAccountLinks()}
                    </>
                  ) : (
                    <div className="flex gap-2">
                      <Link
                        to="/login"
                        onClick={closeMenus}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700"
                      >
                        <LogIn size={16} /> Login
                      </Link>
                      <Link
                        to="/register"
                        onClick={closeMenus}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-500 px-3 py-2.5 text-sm font-semibold text-white"
                      >
                        <UserPlus size={16} /> Register
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;