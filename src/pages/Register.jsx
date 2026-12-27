import { useContext, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { AuthContext } from "../contexts/AuthProvider.jsx";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const FEATURES = [
  { icon: MapPin, title: "Discover turfs", description: "Explore sports venues around Dhaka." },
  { icon: CalendarCheck, title: "Book your slot", description: "Find a time that works for your team." },
  { icon: ShieldCheck, title: "Manage bookings", description: "Keep track of your activity in one place." },
];

const ROLES = [
  { value: "customer", label: "Customer", icon: UserRound },
  { value: "owner", label: "Turf Owner", icon: Building2 },
];

const inputClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:bg-slate-50";

function getStrength(password) {
  if (!password) return null;
  if (password.length < 6) return { label: "Weak", width: "25%", color: "bg-red-500", text: "text-red-600" };

  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  if (score >= 3) return { label: "Strong", width: "100%", color: "bg-emerald-600", text: "text-emerald-700" };
  if (score >= 2) return { label: "Good", width: "70%", color: "bg-emerald-400", text: "text-emerald-600" };
  return { label: "Fair", width: "45%", color: "bg-amber-500", text: "text-amber-700" };
}

function getErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use": "An account already exists with this email.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Please choose a stronger password.",
    "auth/network-request-failed": "Check your internet connection and try again.",
    "auth/operation-not-allowed": "Email registration is currently unavailable.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
  };
  return messages[error?.code] || error?.message || "Registration failed. Please try again.";
}

function Brand({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-xl font-black text-white shadow-lg shadow-emerald-500/20">
        K
      </span>
      <span className={`text-2xl font-bold tracking-tight ${light ? "text-white" : "text-slate-950"}`}>
        Khelaro
      </span>
    </Link>
  );
}

function Field({ name, label, icon: Icon, type = "text", value, onChange, placeholder, disabled, autoComplete, required = false, minLength, maxLength, password = false, optional = false, children }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold text-slate-700">
        {label} {optional && <span className="text-xs font-normal text-slate-400">(optional)</span>}
      </label>
      <div className="group relative">
        <Icon size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600" />
        <input
          id={name}
          name={name}
          type={password ? (visible ? "text" : "password") : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          minLength={minLength}
          maxLength={maxLength}
          className={`${inputClass} ${password ? "pr-12" : ""}`}
        />
        {password && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setVisible((prev) => !prev)}
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            aria-pressed={visible}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-emerald-600"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, loading: authLoading } = useContext(AuthContext);
  const reduceMotion = useReducedMotion();
  const [role, setRole] = useState(
    searchParams.get("role")?.toLowerCase() === "owner" ? "owner" : "customer"
  );
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "", confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [profilePending, setProfilePending] = useState(false);
  const pendingUser = useRef(null);
  const inFlight = useRef(false);
  const isLoading = submitting || authLoading;
  const strength = getStrength(form.password);
  const matches = form.password === form.confirmPassword;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inFlight.current || isLoading) return;
    setError("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (!pendingUser.current) {
      if (!name || !email || !form.password || !form.confirmPassword) {
        setError("Please complete all required fields.");
        return;
      }
      if (form.password.length < 6 || !matches) {
        setError("Use at least 6 characters and make sure passwords match.");
        return;
      }
    }

    inFlight.current = true;
    setSubmitting(true);
    try {
      if (!pendingUser.current) {
        const user = await register(name, email, form.password);
        if (!user?.uid) throw new Error("Registration could not be completed.");
        pendingUser.current = {
          user,
          profile: {
            uid: user.uid,
            name,
            email,
            phone: form.phone.trim(),
            role: role === "owner" ? "owner" : "user",
          },
        };
        setProfilePending(true);
      }

      const { user, profile } = pendingUser.current;
      const token = typeof user.getIdToken === "function" ? await user.getIdToken() : null;
      const response = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(profile),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Could not save your profile.");

      navigate(profile.role === "owner" ? "/owner-dashboard" : "/dashboard", { replace: true });
    } catch (err) {
      setError(
        pendingUser.current
          ? "Your account was created, but profile setup failed. Retry to save your profile."
          : getErrorMessage(err)
      );
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  const fieldProps = (name) => ({
    name, value: form[name], onChange: handleChange, disabled: isLoading || profilePending,
  });

  return (
    <main className="relative isolate min-h-[calc(100vh-72px)] bg-slate-50 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-emerald-100/60 to-transparent" />
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="mx-auto grid max-w-6xl overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_80px_-40px_rgba(15,23,42,0.3)] lg:grid-cols-[0.9fr_1.1fr]"
      >
        <aside className="relative hidden overflow-hidden bg-[#062c25] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.3),transparent_55%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-28 h-80 w-80 rounded-full border border-emerald-300/15" />
          <div className="relative">
            <Brand light />
            <div className="mt-20">
              <span className="inline-flex rounded-full border border-emerald-300/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-200">
                Khelaro community
              </span>
              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                Your next game <span className="block text-emerald-300">starts here.</span>
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-7 text-emerald-50/75">
                Create an account to book sports venues or manage your turf business.
              </p>
            </div>
          </div>
          <div className="relative mt-16 space-y-5 border-t border-white/10 pt-8">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-emerald-300">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-50/65">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="px-5 py-8 sm:px-10 sm:py-10 xl:px-16">
          <div className="mx-auto max-w-md">
            <div className="mb-8 lg:hidden"><Brand /></div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Get started</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Create your account</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Choose your account type and enter your details.</p>

            {error && (
              <div role="alert" className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <fieldset disabled={isLoading || profilePending}>
                <legend className="mb-2 text-sm font-semibold text-slate-700">Account type</legend>
                <div className="grid grid-cols-2 gap-3">
                  {ROLES.map(({ value, label, icon: Icon }) => {
                    const selected = role === value;
                    return (
                      <label key={value} className={`relative flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors focus-within:ring-4 focus-within:ring-emerald-500/15 ${selected ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                        <input
                          type="radio"
                          name="role"
                          value={value}
                          checked={selected}
                          onChange={() => { setRole(value); setError(""); }}
                          className="sr-only"
                        />
                        <Icon size={19} className="shrink-0" />
                        {label}
                        {selected && <Check size={15} className="ml-auto shrink-0" />}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <Field {...fieldProps("name")} label="Full name" icon={UserRound} placeholder="Enter your full name" autoComplete="name" maxLength={80} required />
              <Field {...fieldProps("email")} label="Email address" icon={Mail} type="email" placeholder="you@example.com" autoComplete="email" required />
              <Field {...fieldProps("phone")} label="Phone number" icon={Phone} type="tel" placeholder="+880 1XXXXXXXXX" autoComplete="tel" optional />
              <Field {...fieldProps("password")} label="Password" icon={Lock} placeholder="Create a password" autoComplete="new-password" password required minLength={6}>
                {strength ? (
                  <div className="mt-2.5">
                    <div role="progressbar" aria-label="Password strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={parseInt(strength.width, 10)} className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${strength.color}`} style={{ width: strength.width }} />
                    </div>
                    <p className={`mt-1 text-xs font-medium ${strength.text}`}>{strength.label} password</p>
                  </div>
                ) : <p className="mt-1.5 text-xs text-slate-500">Use at least 6 characters.</p>}
              </Field>
              <Field {...fieldProps("confirmPassword")} label="Confirm password" icon={Lock} placeholder="Re-enter your password" autoComplete="new-password" password required>
                {form.confirmPassword && (
                  <p className={`mt-1.5 flex items-center gap-1.5 text-xs ${matches ? "text-emerald-700" : "text-red-600"}`}>
                    {matches ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                    {matches ? "Passwords match" : "Passwords do not match"}
                  </p>
                )}
              </Field>

              <button
                type="submit"
                disabled={isLoading}
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-md shadow-emerald-600/15 transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isLoading ? (
                  <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" /> Processing...</>
                ) : (
                  <>{profilePending ? "Retry profile setup" : "Create account"} <ArrowRight size={17} className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-emerald-700 hover:underline">Sign in</Link>
            </p>
          </div>
        </section>
      </motion.div>
    </main>
  );
}