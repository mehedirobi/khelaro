import { useEffect, useMemo, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Heart,
  UserRound,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import useAuth from "../../hooks/useAuth";
import Logo from "../Logo";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const CACHE_KEY = "khelaro-user";

const menuItems = [
  {
    name: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Bookings",
    path: "/dashboard/bookings",
    icon: CalendarDays,
  },
  {
    name: "Wishlist",
    path: "/dashboard/wishlist",
    icon: Heart,
  },
  {
    name: "My Profile",
    path: "/dashboard/profile",
    icon: UserRound,
  },
];

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-green-600 focus-visible:ring-offset-2";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const getInitials = (name = "User") => {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length > 1) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return name.charAt(0).toUpperCase() || "U";
};

const getCachedUser = (email) => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);

    if (!cached) return null;

    const parsed = JSON.parse(cached);

    return (
      typeof parsed?.email === "string" &&
      parsed.email.trim().toLowerCase() === email
    )
      ? parsed
      : null;
  } catch {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch {
      // Storage may be unavailable.
    }

    return null;
  }
};

const saveCachedUser = (user) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(user));
  } catch {
    // Continue without caching.
  }
};

// --------------------------------------------------
// Sidebar Navigation Item
// --------------------------------------------------

function SidebarNavItem({ item, reduceMotion }) {
  const { name, path, icon: Icon } = item;

  return (
    <NavLink
      to={path}
      end={path === "/dashboard"}
      className={({ isActive }) => `
        group relative flex items-center gap-3
        rounded-xl px-3 py-2.5
        text-[13px] font-semibold tracking-[-0.01em]
        transition-colors duration-200
        motion-reduce:transition-none
        ${
          isActive
            ? "text-white"
            : "text-slate-600 hover:bg-slate-50 hover:text-green-800"
        }
        ${focusClass}
      `}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="dashboard-sidebar-active"
              aria-hidden="true"
              className="
                absolute inset-0 rounded-xl
                bg-[#166534]
                shadow-[0_4px_12px_rgba(22,101,52,0.15)]
              "
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      stiffness: 400,
                      damping: 34,
                      mass: 0.8,
                    }
              }
            />
          )}

          <span
            className={`
              relative z-10 flex h-9 w-9 shrink-0
              items-center justify-center rounded-lg
              transition-colors duration-200
              ${
                isActive
                  ? "bg-white/10 text-white"
                  : "bg-slate-100/80 text-slate-500 group-hover:bg-green-50 group-hover:text-green-800"
              }
            `}
          >
            <Icon
              size={18}
              strokeWidth={isActive ? 2.2 : 1.8}
              aria-hidden="true"
              className="
                transition-transform duration-200
                group-hover:scale-105
                motion-reduce:transition-none
              "
            />
          </span>

          <span className="relative z-10 flex-1">
            {name}
          </span>

          {isActive ? (
            <motion.span
              initial={reduceMotion ? false : { opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="
                relative z-10 h-1.5 w-1.5
                shrink-0 rounded-full bg-white
              "
            />
          ) : (
            <ChevronRight
              size={15}
              aria-hidden="true"
              className="
                relative z-10 shrink-0
                -translate-x-1 text-slate-300
                opacity-0 transition-all duration-200
                group-hover:translate-x-0
                group-hover:opacity-100
              "
            />
          )}
        </>
      )}
    </NavLink>
  );
}

// --------------------------------------------------
// User Profile
// --------------------------------------------------

function UserProfile({
  userName,
  email,
  photo,
  role,
  initials,
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className="
        flex items-center gap-3
        rounded-2xl border border-slate-200/70
        bg-slate-50/80 p-3
        transition-colors duration-200
        hover:border-green-200 hover:bg-green-50/40
      "
    >
      <div className="relative shrink-0">
        {photo && !imageError ? (
          <img
            src={photo}
            alt={`${userName}'s profile`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="
              h-11 w-11 rounded-full
              border-2 border-white
              object-cover shadow-sm
            "
          />
        ) : (
          <div
            aria-hidden="true"
            className="
              flex h-11 w-11 items-center justify-center
              rounded-full border-2 border-white
              bg-green-100 text-sm font-bold
              text-green-800 shadow-sm
            "
          >
            {initials}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="
            truncate text-[13px] font-bold
            tracking-[-0.01em] text-slate-900
          "
          title={userName}
        >
          {userName}
        </p>

        <p
          className="mt-0.5 truncate text-[11px] text-slate-500"
          title={email}
        >
          {email || "Account information"}
        </p>

        {role && (
          <span
            className="
              mt-1 inline-flex items-center
              rounded-full bg-green-100/80
              px-2 py-0.5 text-[9px]
              font-bold uppercase tracking-wider
              text-green-800
            "
          >
            {role}
          </span>
        )}
      </div>
    </div>
  );
}

// --------------------------------------------------
// Dashboard Sidebar
// --------------------------------------------------

const DashboardSidebar = () => {
  const { currentUser } = useAuth();
  const reduceMotion = useReducedMotion();

  const [fetchedUser, setFetchedUser] = useState(null);

  const userEmail =
    currentUser?.email?.trim().toLowerCase() || "";
  const cachedUser = useMemo(
    () => (userEmail ? getCachedUser(userEmail) : null),
    [userEmail]
  );

  // ------------------------------------------------
  // Fetch user information
  // ------------------------------------------------

  useEffect(() => {
    if (!userEmail) return;

    const controller = new AbortController();

    const loadUserData = async () => {
      try {
        const response = await fetch(
          `${API_URL}/users/${encodeURIComponent(userEmail)}`,
          {
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`User request failed: ${response.status}`);
        }

        const data = await response.json();
        const mongoUser = data?.user || data;

        if (
          !mongoUser ||
          typeof mongoUser !== "object" ||
          typeof mongoUser.email !== "string" ||
          mongoUser.email.trim().toLowerCase() !== userEmail
        ) {
          throw new Error("Invalid user response.");
        }

        if (controller.signal.aborted) return;

        setFetchedUser(mongoUser);
        saveCachedUser(mongoUser);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Dashboard user fetch error:", error);
        }
      }
    };

    loadUserData();

    return () => controller.abort();
  }, [userEmail]);

  // ------------------------------------------------
  // User information
  // ------------------------------------------------

  const userData =
    fetchedUser?.email?.trim().toLowerCase() === userEmail
      ? fetchedUser
      : cachedUser;

  const userName =
    userData?.name?.trim() ||
    currentUser?.displayName ||
    userEmail.split("@")[0] ||
    "User";

  const displayedEmail =
    currentUser?.email || userData?.email || "";

  const userPhoto =
    userData?.photoURL || currentUser?.photoURL || "";

  const userRole =
    userData?.role || currentUser?.role || "Customer";

  const userInitials = getInitials(userName);

  // ------------------------------------------------
  // Animation
  // ------------------------------------------------

  const sidebarMotion = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, x: -12 },
        animate: { opacity: 1, x: 0 },
        transition: {
          duration: 0.35,
          ease: [0.22, 1, 0.36, 1],
        },
      };

  // ------------------------------------------------
  // Render
  // ------------------------------------------------

  return (
    <motion.aside
      {...sidebarMotion}
      aria-label="Dashboard sidebar"
      className="
        fixed inset-y-0 left-0 z-40
        hidden w-[280px] flex-col
        overflow-y-auto overscroll-contain
        border-r border-slate-200/70
        bg-white
        shadow-[4px_0_24px_rgba(15,23,42,0.025)]
        scrollbar-thin scrollbar-thumb-slate-200
        scrollbar-track-transparent
        lg:flex
      "
    >
      {/* Brand */}

      <div
        className="
          flex h-[76px] shrink-0 items-center
          justify-between border-b border-slate-100
          px-6
        "
      >
        <Link
          to="/"
          aria-label="Khelaro home"
          className={`
            flex min-w-0 items-center
            transition-opacity hover:opacity-80
            ${focusClass}
          `}
        >
          <Logo />
        </Link>

        <span
          className="
            shrink-0 rounded-full
            border border-green-100
            bg-green-50 px-2.5 py-1
            text-[9px] font-bold
            uppercase tracking-wider text-green-800
          "
        >
          User
        </span>
      </div>

      {/* Account */}

      <section className="shrink-0 border-b border-slate-100 p-4">
        <div className="mb-3 flex items-center justify-between px-1">
          <p
            className="
              text-[10px] font-bold uppercase
              tracking-[0.14em] text-slate-400
            "
          >
            Your Account
          </p>

          <span
            className="
              h-1.5 w-1.5 rounded-full
              bg-green-500
              shadow-[0_0_0_3px_rgba(34,197,94,0.10)]
            "
            aria-hidden="true"
          />
        </div>

        <UserProfile
          key={userPhoto || userName}
          userName={userName}
          email={displayedEmail}
          photo={userPhoto}
          role={userRole}
          initials={userInitials}
        />
      </section>

      {/* Navigation */}

      <nav
        aria-label="Dashboard navigation"
        className="shrink-0 px-4 py-6"
      >
        <div className="mb-3 flex items-center justify-between px-3">
          <p
            className="
              text-[10px] font-bold uppercase
              tracking-[0.15em] text-slate-400
            "
          >
            Workspace
          </p>

          <span className="text-[10px] font-medium text-slate-300">
            {menuItems.length} items
          </span>
        </div>

        <div className="space-y-1.5">
          {menuItems.map((item) => (
            <SidebarNavItem
              key={item.path}
              item={item}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>
      </nav>

      {/* Explore Turfs */}

      <div className="shrink-0 px-4 pb-5">
        <div
          className="
            relative overflow-hidden rounded-2xl
            border border-green-100/80
            bg-gradient-to-br from-green-50 via-white to-white
            p-4
          "
        >
          <div
            aria-hidden="true"
            className="
              absolute -right-8 -top-8
              h-24 w-24 rounded-full
              bg-green-100/50 blur-2xl
            "
          />

          <div
            className="
              relative mb-3 flex h-9 w-9
              items-center justify-center
              rounded-xl border border-green-100
              bg-white text-green-700 shadow-sm
            "
          >
            <CalendarDays size={17} strokeWidth={2} />
          </div>

          <div className="relative">
            <p className="text-[13px] font-bold tracking-tight text-slate-900">
              Ready to play?
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Find your perfect turf and book your next game.
            </p>

            <Link
              to="/turfs"
              className={`
                mt-3 inline-flex items-center gap-1.5
                text-[11px] font-bold text-green-800
                transition-all duration-200
                hover:gap-2.5 hover:text-green-700
                motion-reduce:transition-none
                ${focusClass}
              `}
            >
              Explore Turfs
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}

      <div
        className="
          mt-auto shrink-0
          border-t border-slate-100
          px-4 py-4
        "
      >
        <p className="text-center text-[10px] font-medium text-slate-400">
          © {new Date().getFullYear()} Khelaro. All rights reserved.
        </p>
      </div>
    </motion.aside>
  );
};

export default DashboardSidebar;