import { useContext, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { AuthContext } from "../contexts/AuthProvider.jsx";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const ROLE_ROUTES = {
  user: "/dashboard",
  owner: "/owner-dashboard",
  admin: "/admin-dashboard",
};

const FEATURES = [
  { icon: MapPin, title: "Discover sports turfs" },
  { icon: CalendarDays, title: "Book your preferred slot" },
  { icon: ShieldCheck, title: "Manage your reservations" },
];

const ERROR_MESSAGES = {
  USER_PROFILE_NOT_FOUND:
    "Your Khelaro profile was not found. Please complete registration first.",
  USER_EMAIL_MISMATCH:
    "Your account details do not match. Please contact support.",
  BACKEND_CONNECTION_ERROR:
    "Unable to connect to Khelaro. Please try again.",
  INVALID_ROLE:
    "Your account role is invalid. Please contact support.",
  "auth/invalid-credential": "Invalid email or password.",
  "auth/user-not-found": "Invalid email or password.",
  "auth/wrong-password": "Invalid email or password.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/too-many-requests":
    "Too many attempts. Please try again later.",
  "auth/network-request-failed":
    "Network error. Check your connection and try again.",
  "auth/user-disabled": "This account has been disabled.",
};

const getErrorMessage = (error) =>
  ERROR_MESSAGES[error?.message] ||
  ERROR_MESSAGES[error?.code] ||
  "Unable to sign in. Please try again.";

const focusStyle =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2";

const inputStyle =
  "h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-base text-slate-900 outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 disabled:cursor-not-allowed disabled:bg-slate-50 sm:text-sm";

function Brand({ light = false }) {
  return (
    <Link
      to="/"
      aria-label="Khelaro home"
      className={`inline-flex w-fit items-center gap-3 rounded-lg ${focusStyle}`}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white shadow-sm">
        K
      </span>
      <span
        className={`text-2xl font-bold tracking-[-0.045em] ${
          light ? "text-white" : "text-slate-950"
        }`}
      >
        Khelaro
      </span>
    </Link>
  );
}

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-[#103b30] p-10 lg:flex lg:flex-col lg:justify-between xl:p-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl"
      />

      <div className="relative">
        <Brand light />

        <div className="mt-14 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
            Find. Book. Play.
          </p>
          <h2 className="mt-4 text-[clamp(2.4rem,3.5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.05em] text-white">
            Your next game
            <span className="block text-emerald-300">starts here.</span>
          </h2>
          <p className="mt-5 text-base leading-7 text-emerald-50/80">
            Discover venues, book a time slot, and keep your upcoming
            games in one place.
          </p>
        </div>
      </div>

      <ul className="relative mt-12 space-y-3 border-t border-white/15 pt-7">
        {FEATURES.map(({ icon: Icon, title }) => (
          <li key={title} className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
              <Icon size={19} aria-hidden="true" />
            </span>
            <span className="text-sm font-medium text-white/90">{title}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

async function getMongoUser(email) {
  let response;

  try {
    response = await fetch(
      `${API_URL}/users/${encodeURIComponent(email)}`,
      { headers: { Accept: "application/json" } }
    );
  } catch {
    throw new Error("BACKEND_CONNECTION_ERROR");
  }

  if (response.status === 404) {
    throw new Error("USER_PROFILE_NOT_FOUND");
  }

  if (!response.ok) {
    throw new Error("BACKEND_CONNECTION_ERROR");
  }

  const data = await response.json();
  const user = data?.user;

  if (!user || typeof user.email !== "string") {
    throw new Error("USER_PROFILE_NOT_FOUND");
  }

  if (user.email.trim().toLowerCase() !== email) {
    throw new Error("USER_EMAIL_MISMATCH");
  }

  return user;
}

function Login() {
  const navigate = useNavigate();
  const { login, loading: authLoading } = useContext(AuthContext);
  const reduceMotion = useReducedMotion();
  const submitting = useRef(false);

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isLoading = loading || authLoading;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting.current || isLoading) return;

    const email = form.email.trim().toLowerCase();
    if (!email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    submitting.current = true;
    setLoading(true);
    setError("");

    try {
      const firebaseUser = await login(email, form.password);
      const firebaseEmail = firebaseUser?.email?.trim().toLowerCase();

      if (!firebaseEmail) {
        throw new Error("USER_PROFILE_NOT_FOUND");
      }

      const mongoUser = await getMongoUser(firebaseEmail);
      const role = String(mongoUser.role || "").trim().toLowerCase();

      if (!Object.hasOwn(ROLE_ROUTES, role)) {
        throw new Error("INVALID_ROLE");
      }

      const finalUser = {
        ...mongoUser,
        uid: firebaseUser.uid,
        email: firebaseEmail,
        role,
      };

      localStorage.setItem("khelaro-user", JSON.stringify(finalUser));
      localStorage.setItem("khelaro-uid", firebaseUser.uid);

      navigate(ROLE_ROUTES[role], { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <main className="relative isolate flex min-h-[calc(100dvh-72px)] items-center overflow-hidden bg-[#f3f8f5] px-4 py-8 text-slate-900 antialiased sm:px-6 sm:py-12 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 -z-10 h-80 w-80 rounded-full bg-emerald-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 -z-10 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl"
      />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_24px_80px_-35px_rgba(15,23,42,0.22)] lg:grid-cols-[0.95fr_1.05fr]"
      >
        <BrandPanel />

        <section className="flex items-center justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
          <div className="w-full max-w-[420px]">
            <div className="mb-8 lg:hidden">
              <Brand />
            </div>

            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
              <span className="h-1.5 w-5 rounded-full bg-emerald-500" />
              Welcome back
            </p>
            <h1 className="mt-3 text-[clamp(2rem,3.2vw,2.75rem)] font-bold leading-tight tracking-[-0.045em] text-slate-950">
              Sign in to Khelaro
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              Access your account to manage bookings and find your next game.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" aria-busy={isLoading}>
              <div>
                <label htmlFor="login-email" className="mb-2 block text-sm font-semibold text-slate-700">
                  Email address
                </label>
                <div className="group relative">
                  <Mail
                    size={18}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-emerald-600"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    disabled={isLoading}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputStyle}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="login-password" className="text-sm font-semibold text-slate-700">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className={`rounded text-sm font-semibold text-emerald-700 hover:text-emerald-800 ${focusStyle}`}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="group relative">
                  <LockKeyhole
                    size={18}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-emerald-600"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    disabled={isLoading}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className={`${inputStyle} pr-14`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    disabled={isLoading}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className={`absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 ${focusStyle}`}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={isLoading}
                whileTap={reduceMotion || isLoading ? undefined : { scale: 0.985 }}
                className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-[background-color,box-shadow] duration-200 hover:bg-emerald-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70 ${focusStyle}`}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight
                      size={17}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                    />
                  </>
                )}
              </motion.button>
            </form>

            <p className="mt-6 text-center text-sm leading-6 text-slate-600">
              New to Khelaro?{" "}
              <Link to="/register" className={`rounded font-semibold text-emerald-700 hover:underline ${focusStyle}`}>
                Create an account
              </Link>
            </p>

            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700">
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-900">Own a sports turf?</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  List your venue and manage bookings on Khelaro.
                </p>
                <Link
                  to="/register?role=owner"
                  className={`group mt-2 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-emerald-700 hover:text-emerald-800 ${focusStyle}`}
                >
                  Register as an owner
                  <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none" />
                </Link>
              </div>
            </div>

            <p className="mt-7 text-center text-xs text-slate-500">
              © {new Date().getFullYear()} Khelaro
            </p>
          </div>
        </section>
      </motion.div>
    </main>
  );
}

export default Login;