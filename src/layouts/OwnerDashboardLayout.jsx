
import {
  NavLink,
  Outlet,
  Link,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  MapPin,
  PlusCircle,
  CalendarDays,
  Wallet,
  UserRound,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import {
  useContext,
  useEffect,
  useState,
} from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import AuthContext from "../contexts/AuthContext";

const navItems = [
  {
    name: "Overview",
    path: "/owner-dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "My Turfs",
    path: "/owner-dashboard/turfs",
    icon: MapPin,
  },
  {
    name: "Add Turf",
    path: "/owner-dashboard/add-turf",
    icon: PlusCircle,
  },
  {
    name: "Bookings",
    path: "/owner-dashboard/bookings",
    icon: CalendarDays,
  },
  {
    name: "Revenue",
    path: "/owner-dashboard/revenue",
    icon: Wallet,
  },
  {
    name: "Profile",
    path: "/owner-dashboard/profile",
    icon: UserRound,
  },
];

const ease = [0.22, 1, 0.36, 1];

const homeButtonClass =
  "group inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 shadow-sm transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-md active:scale-[0.97] sm:px-4";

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

const SidebarContent = ({
  currentUser,
  displayName,
  email,
  avatarLetter,
  onNavigate,
  mobile = false,
  reducedMotion,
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

            <span className="block text-[10px] font-semibold uppercase tracking-[0.17em] text-slate-400">
              Owner Workspace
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

      {/* Owner Information */}
      <div className="shrink-0 border-b border-slate-100 p-4 sm:p-5">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 transition duration-200 hover:border-emerald-100 hover:bg-emerald-50/40">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-100 text-sm font-bold text-emerald-700">
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              avatarLetter
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-900">
              {displayName}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-500">
              {email || "Owner Account"}
            </p>
          </div>

          <ShieldCheck
            size={17}
            className="shrink-0 text-emerald-600"
          />
        </div>

        <div className="mt-3 flex items-center gap-2 px-1">
          <span className="relative flex h-2 w-2">
            {!reducedMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
            )}

            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>

          <span className="text-[11px] font-medium text-slate-500">
            Owner workspace
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Owner dashboard navigation"
        className="flex-1 px-4 py-5"
      >
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Workspace
        </p>

        <div className="space-y-1.5">
          {navItems.map((item) => {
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
                            : "owner-active-navigation"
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
                            : "owner-active-indicator"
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
              Owner Management Panel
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

const OwnerDashboardLayout = () => {
  const { currentUser } = useContext(AuthContext);

  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const displayName =
    currentUser?.displayName?.trim() || "Turf Owner";

  const email = currentUser?.email || "";

  const avatarLetter = displayName.charAt(0).toUpperCase();

  const activePage =
    navItems.find((item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path)
    )?.name || "Dashboard";

  const closeSidebar = () => setSidebarOpen(false);

  // Close mobile sidebar after navigation.
  useEffect(() => {
    // Keep the mobile drawer in sync with browser history navigation.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSidebarOpen(false);
  }, [location.pathname]);

  // Lock background scrolling while mobile drawer is open.
  useEffect(() => {
    if (!sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sidebarOpen]);

  // Escape key support.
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
    currentUser,
    displayName,
    email,
    avatarLetter,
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

        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-lg font-extrabold text-white shadow-md shadow-emerald-600/20">
            K
          </div>

          <div>
            <span className="block text-lg font-extrabold tracking-tight text-slate-900">
              Khelaro
            </span>

            <span className="block text-[9px] font-semibold uppercase tracking-[0.15em] text-slate-400">
              Owner Workspace
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <HomeButton />

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
            aria-controls="owner-mobile-sidebar"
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
              id="owner-mobile-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Owner navigation"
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
      <main className="min-h-screen lg:ml-[270px]">

        {/* Desktop Topbar */}
        <header className="sticky top-0 z-20 hidden h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/85 px-6 backdrop-blur-xl xl:px-8 lg:flex">

          <div>
            <p className="text-sm font-bold text-slate-800">
              {activePage}
            </p>

            <p className="mt-0.5 text-[11px] text-slate-400">
              Manage your turf business from one place.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <HomeButton />

            <div className="h-8 w-px bg-slate-200" />

            <div className="text-right">
              <p className="text-xs font-bold text-slate-800">
                {displayName}
              </p>

              <p className="mt-0.5 text-[10px] text-slate-400">
                Turf Owner
              </p>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-emerald-100 bg-emerald-50 text-sm font-bold text-emerald-700">
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                avatarLetter
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-7 xl:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default OwnerDashboardLayout;
