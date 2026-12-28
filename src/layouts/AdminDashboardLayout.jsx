
import { useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  UserCheck,
  MapPinned,
  CalendarCheck,
  CircleDollarSign,
  UserCircle,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import useAuth from "../hooks/useAuth";

const menuItems = [
  {
    name: "Overview",
    path: "/admin-dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "Users",
    path: "/admin-dashboard/users",
    icon: Users,
  },
  {
    name: "Owners",
    path: "/admin-dashboard/owners",
    icon: UserCheck,
  },
  {
    name: "Turfs",
    path: "/admin-dashboard/turfs",
    icon: MapPinned,
  },
  {
    name: "Bookings",
    path: "/admin-dashboard/bookings",
    icon: CalendarCheck,
  },
  {
    name: "Revenue",
    path: "/admin-dashboard/revenue",
    icon: CircleDollarSign,
  },
  {
    name: "Profile",
    path: "/admin-dashboard/profile",
    icon: UserCircle,
  },
];

const ease = [0.22, 1, 0.36, 1];

const homeButtonClass =
  "group inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 shadow-sm transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-md active:scale-[0.97] sm:px-4";

const HomeButton = ({ onClick }) => (
  <Link
    to="/"
    onClick={onClick}
    aria-label="Back to home page"
    className={homeButtonClass}
  >
    <span>Back to Home</span>

    <ArrowUpRight
      size={16}
      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
    />
  </Link>
);

const AdminProfile = ({
  userName,
  userInitial,
  email,
  photoURL,
  compact = false,
}) => (
  <div
    className={`flex min-w-0 items-center gap-3 ${
      compact
        ? "rounded-2xl border border-slate-100 bg-slate-50/80 p-3"
        : ""
    }`}
  >
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-100 bg-emerald-50 text-sm font-bold text-emerald-700">
      {photoURL ? (
        <img
          src={photoURL}
          alt={userName}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      ) : (
        userInitial
      )}
    </div>

    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-bold text-slate-900">
        {userName}
      </p>

      <p className="mt-0.5 truncate text-xs text-slate-500">
        {email || "Administrator"}
      </p>
    </div>

    {compact && (
      <ShieldCheck
        size={17}
        className="shrink-0 text-emerald-600"
      />
    )}
  </div>
);

const SidebarContent = ({
  userName,
  userInitial,
  email,
  photoURL,
  onNavigate,
  reducedMotion,
  mobile = false,
}) => {
  return (
    <div className="flex min-h-full flex-col bg-white">

      {/* Brand */}
      <div className="relative z-10 flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 bg-white px-5 sm:px-6">
        <Link
          to="/"
          onClick={onNavigate}
          className="group flex items-center gap-3"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-xl font-extrabold text-white shadow-lg shadow-emerald-600/20 transition duration-300 group-hover:scale-105 group-hover:rotate-[-5deg]">
            K
          </div>

          <div>
            <span className="block text-xl font-extrabold tracking-tight text-slate-900">
              Khelaro
            </span>

            <span className="block text-[10px] font-semibold uppercase tracking-[0.17em] text-emerald-600">
              Admin Workspace
            </span>
          </div>
        </Link>

        {mobile && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Admin Information */}
      <div className="shrink-0 border-b border-slate-100 p-4 sm:p-5">
        <AdminProfile
          userName={userName}
          userInitial={userInitial}
          email={email}
          photoURL={photoURL}
          compact
        />

        <div className="mt-3 flex items-center gap-2 px-1">
          <span className="relative flex h-2 w-2">
            {!reducedMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
            )}

            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>

          <span className="text-[11px] font-medium text-slate-500">
            Admin workspace
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin dashboard navigation"
        className="flex-1 px-4 py-5"
      >
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Management
        </p>

        <div className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onNavigate}
                className="group block"
              >
                {({ isActive }) => (
                  <div
                    className={`relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors duration-200 ${
                      isActive
                        ? "text-emerald-700"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId={
                          reducedMotion
                            ? undefined
                            : "admin-active-navigation"
                        }
                        className="absolute inset-0 rounded-xl bg-emerald-50"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}

                    {isActive && (
                      <motion.span
                        layoutId={
                          reducedMotion
                            ? undefined
                            : "admin-active-indicator"
                        }
                        className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-emerald-600"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}

                    <Icon
                      size={19}
                      strokeWidth={isActive ? 2.2 : 1.8}
                      className={`relative z-10 shrink-0 transition-colors duration-200 ${
                        isActive
                          ? "text-emerald-600"
                          : "text-slate-400 group-hover:text-slate-700"
                      }`}
                    />

                    <span className="relative z-10 min-w-0 flex-1">
                      {item.name}
                    </span>

                    {isActive && (
                      <ChevronRight
                        size={16}
                        className="relative z-10 shrink-0 text-emerald-600"
                      />
                    )}
                  </div>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Sidebar Footer */}
      <div className="mt-auto shrink-0 border-t border-slate-100 px-5 py-4">

        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-slate-700">
              Khelaro Dashboard
            </p>

            <p className="mt-1 text-[10px] text-slate-400">
              Platform Administration
            </p>
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck size={18} />
          </div>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-3 text-center">
          <p className="text-[10px] font-medium text-slate-400">
            © {new Date().getFullYear()} Khelaro
          </p>
        </div>
      </div>
    </div>
  );
};

const AdminDashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const { currentUser, logout } = useAuth();

  // User Information
  const userName =
    currentUser?.displayName?.trim() ||
    currentUser?.email?.split("@")[0] ||
    "Admin";

  const email = currentUser?.email || "";
  const userInitial = userName.charAt(0).toUpperCase();
  const photoURL = currentUser?.photoURL || "";

  // Active Page
  const activePage =
    menuItems.find((item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path)
    )?.name || "Admin Dashboard";

  // Close Sidebar
  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // Close drawer after route navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Prevent background scrolling
  useEffect(() => {
    if (!sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sidebarOpen]);

  // Escape key support
  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  // Logout
  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await logout();

      localStorage.removeItem("khelaro-user");
      localStorage.removeItem("khelaro-uid");

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  // Animation Variants
  const sidebarVariants = {
    hidden: {
      x: "-100%",
    },
    visible: {
      x: 0,
      transition: {
        duration: reducedMotion ? 0 : 0.32,
        ease,
      },
    },
    exit: {
      x: "-100%",
      transition: {
        duration: reducedMotion ? 0 : 0.24,
        ease,
      },
    },
  };

  const overlayVariants = {
    hidden: {
      opacity: 0,
    },
    visible: {
      opacity: 1,
      transition: {
        duration: reducedMotion ? 0 : 0.2,
      },
    },
    exit: {
      opacity: 0,
      transition: {
        duration: reducedMotion ? 0 : 0.18,
      },
    },
  };

  const sidebarProps = {
    userName,
    userInitial,
    email,
    photoURL,
    onNavigate: closeSidebar,
    reducedMotion,
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[270px] overflow-y-auto overscroll-contain border-r border-slate-200/80 bg-white [scrollbar-gutter:stable] [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] lg:block">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 shadow-sm shadow-slate-900/[0.02] backdrop-blur-xl lg:hidden">

        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-lg font-extrabold text-white shadow-md shadow-emerald-600/20">
            K
          </div>

          <div className="min-w-0">
            <span className="block text-lg font-extrabold tracking-tight text-slate-900">
              Khelaro
            </span>

            <span className="block text-[9px] font-semibold uppercase tracking-[0.15em] text-emerald-600">
              Admin Workspace
            </span>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <HomeButton />

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
            aria-controls="admin-mobile-sidebar"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition duration-200 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 active:scale-95"
          >
            <Menu size={21} />
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation overlay"
              onClick={closeSidebar}
              className="fixed inset-0 z-40 cursor-default bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
              variants={overlayVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            />

            <motion.aside
              id="admin-mobile-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Admin navigation"
              className="fixed inset-y-0 left-0 z-50 w-[min(290px,85vw)] overflow-y-auto overscroll-contain bg-white shadow-2xl shadow-slate-950/20 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] lg:hidden"
              variants={sidebarVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <SidebarContent
                {...sidebarProps}
                mobile
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="min-h-screen lg:ml-[270px]">

        {/* Desktop Header */}
        <header className="sticky top-0 z-20 hidden h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/85 px-6 backdrop-blur-xl lg:flex xl:px-8">

          <div>
            <p className="text-sm font-bold text-slate-800">
              {activePage}
            </p>

            <p className="mt-0.5 text-[11px] text-slate-400">
              Manage your Khelaro platform from one place.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <HomeButton />

            <div className="h-8 w-px bg-slate-200" />

            <div className="hidden text-right xl:block">
              <p className="text-xs font-bold text-slate-800">
                {userName}
              </p>

              <p className="mt-0.5 text-[10px] text-slate-400">
                Administrator
              </p>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-emerald-100 bg-emerald-50 text-sm font-bold text-emerald-700">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt={userName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                userInitial
              )}
            </div>
          </div>
        </header>

        {/* Mobile / Tablet Content Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3 lg:hidden">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-800">
              {activePage}
            </p>

            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              Manage your Khelaro platform
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1.5">
            <ShieldCheck
              size={14}
              className="text-emerald-600"
            />

            <span className="text-[10px] font-bold text-emerald-700">
              Admin
            </span>
          </div>
        </div>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-7 xl:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardLayout;
