
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  Loader2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Pencil,
  RotateCcw,
  LockKeyhole,
  UserCircle2,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthContext from "../contexts/AuthContext";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const INITIAL_PROFILE = {
  name: "",
  email: "",
  phone: "",
  role: "owner",
};

const ease = [0.22, 1, 0.36, 1];

const getErrorMessage = async (response) => {
  try {
    const data = await response.json();
    return data.message || data.error || "Something went wrong.";
  } catch {
    return "Something went wrong. Please try again.";
  }
};

const normalizeProfile = (data, currentUser) => ({
  name: data?.name ?? currentUser?.displayName ?? "",
  email: data?.email ?? currentUser?.email ?? "",
  phone: data?.phone ?? "",
  role: data?.role ?? "owner",
});

const revealVariants = {
  hidden: {
    opacity: 0,
    y: -20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease,
    },
  },
};

const Reveal = ({
  children,
  className = "",
  delay = 0,
  reducedMotion,
}) => (
  <motion.div
    className={className}
    variants={revealVariants}
    initial={reducedMotion ? false : "hidden"}
    whileInView={reducedMotion ? undefined : "visible"}
    viewport={{ once: true, amount: 0.1 }}
    transition={{ delay }}
    style={
      reducedMotion
        ? { opacity: 1, transform: "none" }
        : undefined
    }
  >
    {children}
  </motion.div>
);

const InputField = ({
  id,
  name,
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  maxLength,
  error,
  readOnly = false,
  required = false,
  helperText,
  inputMode,
}) => (
  <div>
    <label
      htmlFor={id}
      className="mb-2 block text-sm font-semibold text-slate-700"
    >
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>

    <div className="relative">
      <Icon
        size={18}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        readOnly={readOnly}
        required={required}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? `${id}-error`
            : helperText
              ? `${id}-helper`
              : undefined
        }
        className={`h-12 w-full rounded-xl border pl-11 pr-4 text-sm outline-none transition duration-200 ${
          readOnly
            ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500"
            : "border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
        } ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
            : ""
        }`}
      />
    </div>

    {error && (
      <p
        id={`${id}-error`}
        className="mt-1.5 text-xs font-medium text-red-500"
      >
        {error}
      </p>
    )}

    {!error && helperText && (
      <p
        id={`${id}-helper`}
        className="mt-1.5 text-xs leading-5 text-slate-400"
      >
        {helperText}
      </p>
    )}
  </div>
);

const OwnerProfile = () => {
  const { currentUser } = useContext(AuthContext);
  const reducedMotion = useReducedMotion();

  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [initialProfile, setInitialProfile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const [errors, setErrors] = useState({});

  const isDirty = useMemo(() => {
    if (!initialProfile) return false;

    return (
      profile.name !== initialProfile.name ||
      profile.phone !== initialProfile.phone
    );
  }, [profile, initialProfile]);

  const fetchProfile = useCallback(
    async (signal) => {
      if (!currentUser?.email) {
        setProfile(INITIAL_PROFILE);
        setInitialProfile(null);
        setLoadError("Please sign in to view your profile.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError("");

      try {
        const response = await fetch(
          `${API_URL}/users/${encodeURIComponent(currentUser.email)}`,
          { signal }
        );

        if (!response.ok) {
          throw new Error(await getErrorMessage(response));
        }

        const data = await response.json();

        if (signal?.aborted) return;

        const normalized = normalizeProfile(
          data.user ?? data,
          currentUser
        );

        setProfile(normalized);
        setInitialProfile(normalized);
        setErrors({});
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Owner profile error:", error);

        setLoadError(
          error.message || "Failed to load your profile."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [currentUser]
  );

  useEffect(() => {
    const controller = new AbortController();

    // The effect intentionally starts the data request and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProfile(controller.signal);

    return () => controller.abort();
  }, [fetchProfile, refreshKey]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const name = profile.name.trim();
    const phone = profile.phone.trim();

    if (!name) {
      nextErrors.name = "Full name is required.";
    } else if (name.length < 2) {
      nextErrors.name = "Name must contain at least 2 characters.";
    } else if (name.length > 80) {
      nextErrors.name = "Name cannot exceed 80 characters.";
    }

    if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving || !isDirty) return;

    if (!validateForm()) return;

    if (!currentUser?.email) {
      toast.error("Please sign in again.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: profile.name.trim(),
        phone: profile.phone.trim(),
      };

      const response = await fetch(
        `${API_URL}/users/${encodeURIComponent(currentUser.email)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();
      const returnedUser = data.user ?? data;

      const updatedProfile = {
        ...normalizeProfile(returnedUser, currentUser),
        name: returnedUser.name ?? payload.name,
        email: currentUser.email,
        phone: returnedUser.phone ?? payload.phone,
      };

      setProfile(updatedProfile);
      setInitialProfile(updatedProfile);
      setErrors({});

      toast.success("Profile updated successfully.");
    } catch (error) {
      console.error("Update owner profile error:", error);

      toast.error(
        error.message || "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!initialProfile || saving) return;

    setProfile(initialProfile);
    setErrors({});
  };

  const displayName = profile.name.trim() || "Turf Owner";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const handleRefresh = () => {
    if (saving || loading) return;

    setRefreshKey((value) => value + 1);
  };

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center">
        <div
          className="flex items-center gap-3 text-sm font-medium text-slate-500"
          role="status"
          aria-live="polite"
        >
          <Loader2
            size={20}
            className="animate-spin text-emerald-600"
          />
          Loading your profile...
        </div>
      </div>
    );
  }

  if (loadError && !initialProfile) {
    return (
      <div className="mx-auto flex min-h-[350px] max-w-3xl items-center justify-center">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertCircle size={26} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Unable to load profile
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {loadError}
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Page Header */}
      <Reveal reducedMotion={reducedMotion}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              <UserCircle2 size={15} />
              Account Settings
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Profile
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage your personal information and keep your
              owner account details up to date.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={saving || loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition duration-200 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </Reveal>

      {/* Load Warning */}
      {loadError && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <p className="leading-6">
            {loadError} Your last successfully loaded profile
            is still displayed.
          </p>
        </div>
      )}

      {/* Profile Identity */}
      <Reveal reducedMotion={reducedMotion} delay={0.05}>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Cover */}
          <div className="relative h-28 overflow-hidden bg-gradient-to-r from-emerald-800 via-emerald-600 to-teal-500 sm:h-36">
            <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full border-[25px] border-white/10" />

            <div className="absolute bottom-4 left-6 text-white/90 sm:left-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em]">
                Khelaro
              </p>
              <p className="mt-1 text-xs text-white/70">
                Owner Account
              </p>
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-8">
            <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex min-w-0 items-end gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-emerald-100 text-2xl font-bold text-emerald-700 shadow-md sm:h-24 sm:w-24">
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

                <div className="min-w-0 pb-1">
                  <h2 className="break-words text-lg font-bold text-slate-900 sm:text-xl">
                    {displayName}
                  </h2>

                  <p className="mt-1 break-all text-sm text-slate-500">
                    {profile.email || "No email available"}
                  </p>
                </div>
              </div>

              <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold capitalize text-emerald-700">
                <ShieldCheck size={14} />
                {profile.role || "Owner"}
              </span>
            </div>

            <div className="mt-7 flex items-start gap-3 border-t border-slate-100 pt-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={18} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Keep your profile updated
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Your contact information helps customers
                  and the Khelaro platform reach you when
                  necessary.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Personal Information Form */}
      <Reveal reducedMotion={reducedMotion} delay={0.1}>
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          {/* Form Header */}
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Pencil size={19} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Personal Information
              </h2>

              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Update your name and contact information.
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-5 p-5 sm:p-7">
            <InputField
              id="owner-name"
              name="name"
              label="Full Name"
              icon={UserRound}
              value={profile.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              autoComplete="name"
              maxLength={80}
              required
              error={errors.name}
            />

            <InputField
              id="owner-email"
              label="Email Address"
              icon={Mail}
              type="email"
              value={profile.email}
              readOnly
              autoComplete="email"
              helperText="Your email is linked to your account and cannot be changed here."
            />

            <InputField
              id="owner-phone"
              name="phone"
              label="Phone Number"
              icon={Phone}
              type="tel"
              value={profile.phone}
              onChange={handleChange}
              placeholder="+8801XXXXXXXXX"
              autoComplete="tel"
              inputMode="tel"
              maxLength={20}
              error={errors.phone}
              helperText="Add a reachable phone number for customer communication."
            />

            {/* Account Role */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Account Role
              </label>

              <div className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck
                    size={18}
                    className="text-emerald-600"
                  />

                  <span className="text-sm font-medium capitalize text-slate-700">
                    {profile.role || "Owner"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <LockKeyhole size={13} />
                  Protected
                </div>
              </div>

              <p className="mt-1.5 text-xs text-slate-400">
                Your account role is managed by the platform.
              </p>
            </div>
          </div>

          {/* Form Footer */}
          <div className="flex flex-col gap-4 border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex items-center gap-2 text-xs font-medium">
              {isDirty ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-amber-700">
                    You have unsaved changes.
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2
                    size={15}
                    className="text-emerald-600"
                  />
                  <span className="text-slate-500">
                    Your profile is up to date.
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              {isDirty && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition duration-200 hover:border-slate-300 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw size={15} />
                  Discard
                </button>
              )}

              <button
                type="submit"
                disabled={saving || !isDirty}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/10 transition duration-200 hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={17} />
                )}

                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </Reveal>

      {/* Account Information */}
      <Reveal reducedMotion={reducedMotion} delay={0.15}>
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <ShieldCheck size={19} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Account Security
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
              Your email and account role are protected account
              information. To change authentication credentials
              or account access, use the appropriate account
              management process.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

export default OwnerProfile;
