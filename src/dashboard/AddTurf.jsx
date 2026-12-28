
import {
  useContext,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  MapPin,
  Image as ImageIcon,
  Users,
  Clock,
  Banknote,
  FileText,
  ArrowLeft,
  Plus,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  X,
  Building2,
  Sparkles,
  ShieldCheck,
  Clock3,
} from "lucide-react";
import toast from "react-hot-toast";

import { AuthContext } from "../contexts/AuthProvider";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const INITIAL_FORM = {
  name: "",
  location: "",
  address: "",
  description: "",
  image: "",
  pricePerHour: "",
  capacity: "",
  openingTime: "08:00",
  closingTime: "23:00",
  facilities: "",
};

const inputClass =
  "block min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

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
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const AnimatedSection = ({
  children,
  className = "",
  delay = 0,
  reducedMotion = false,
}) => (
  <motion.section
    initial={reducedMotion ? false : "hidden"}
    whileInView={reducedMotion ? undefined : "visible"}
    viewport={{ once: true, amount: 0.1 }}
    variants={revealVariants}
    transition={{ delay }}
    className={className}
  >
    {children}
  </motion.section>
);

const FieldError = ({ children }) =>
  children ? (
    <p
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
    >
      <AlertCircle size={13} className="shrink-0" />
      {children}
    </p>
  ) : null;

const FormSection = ({
  number,
  icon: Icon,
  title,
  description,
  children,
}) => (
  <section>
    <div className="mb-5 flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold tracking-wider text-emerald-600">
            {number}
          </span>

          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>
        </div>

        <p className="mt-1 text-sm leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>

    {children}
  </section>
);

const InputWrapper = ({ children }) => (
  <div className="relative">{children}</div>
);

const AddTurf = () => {
  const navigate = useNavigate();
  const { currentUser } = useContext(AuthContext);
  const shouldReduceMotion = useReducedMotion();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState(false);

  const facilities = useMemo(() => {
    const uniqueFacilities = new Map();

    formData.facilities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((item) => {
        const key = item.toLowerCase();

        if (!uniqueFacilities.has(key)) {
          uniqueFacilities.set(key, item);
        }
      });

    return [...uniqueFacilities.values()];
  }, [formData.facilities]);

  const previewUrl = formData.image.trim();

  const validateForm = () => {
    const nextErrors = {};

    const name = formData.name.trim();
    const location = formData.location.trim();
    const address = formData.address.trim();
    const description = formData.description.trim();
    const image = formData.image.trim();

    if (name.length < 3) {
      nextErrors.name =
        "Turf name must contain at least 3 characters.";
    } else if (name.length > 100) {
      nextErrors.name =
        "Turf name cannot exceed 100 characters.";
    }

    if (!location) {
      nextErrors.location = "Location is required.";
    }

    if (!address) {
      nextErrors.address = "Full address is required.";
    }

    if (description.length < 20) {
      nextErrors.description =
        "Description must contain at least 20 characters.";
    } else if (description.length > 2000) {
      nextErrors.description =
        "Description cannot exceed 2000 characters.";
    }

    try {
      const parsedUrl = new URL(image);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        nextErrors.image =
          "Use a valid HTTP or HTTPS image URL.";
      }
    } catch {
      nextErrors.image = "Enter a valid image URL.";
    }

    const price = Number(formData.pricePerHour);
    const capacity = Number(formData.capacity);

    if (
      formData.pricePerHour.trim() === "" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      nextErrors.pricePerHour =
        "Price must be greater than zero.";
    }

    if (
      formData.capacity.trim() === "" ||
      !Number.isInteger(capacity) ||
      capacity < 1
    ) {
      nextErrors.capacity =
        "Capacity must be a positive whole number.";
    }

    if (!formData.openingTime || !formData.closingTime) {
      nextErrors.hours =
        "Opening and closing times are required.";
    } else if (
      formData.openingTime >= formData.closingTime
    ) {
      nextErrors.hours =
        "Closing time must be later than opening time.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => {
      if (!previous[name] && !previous.hours) {
        return previous;
      }

      const next = { ...previous };

      delete next[name];

      if (
        name === "openingTime" ||
        name === "closingTime"
      ) {
        delete next.hours;
      }

      return next;
    });

    if (name === "image") {
      setImageError(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (!currentUser?.uid || !currentUser?.email) {
      toast.error("Please sign in before adding a turf.");
      return;
    }

    if (!validateForm()) {
      toast.error("Please correct the highlighted fields.");
      return;
    }

    setLoading(true);

    try {
      const turfInfo = {
        name: formData.name.trim(),
        location: formData.location.trim(),
        address: formData.address.trim(),
        description: formData.description.trim(),
        image: formData.image.trim(),
        pricePerHour: Number(formData.pricePerHour),
        capacity: Number(formData.capacity),
        openingTime: formData.openingTime,
        closingTime: formData.closingTime,
        facilities,
        ownerId: currentUser.uid,
        ownerName: currentUser.displayName || "",
        ownerEmail: currentUser.email,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      const response = await fetch(`${API_URL}/turfs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(turfInfo),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to add turf."
        );
      }

      toast.success("Turf submitted for approval.");

      navigate("/owner-dashboard/turfs", {
        replace: true,
      });
    } catch (error) {
      console.error("Add turf error:", error);

      toast.error(
        error.message ||
          "Unable to add turf. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveImage = () => {
    setFormData((previous) => ({
      ...previous,
      image: "",
    }));

    setImageError(false);

    setErrors((previous) => {
      const next = { ...previous };
      delete next.image;
      return next;
    });
  };

  return (
    <main className="min-w-0 space-y-6 bg-slate-50/60 p-4 sm:p-6 lg:space-y-8 lg:p-8">
      {/* Header */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        className="space-y-5"
      >
        <button
          type="button"
          onClick={() => navigate("/owner-dashboard")}
          disabled={loading}
          className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700 disabled:opacity-50"
        >
          <span className="flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white transition group-hover:border-emerald-200 group-hover:bg-emerald-50">
            <ArrowLeft size={16} />
          </span>

          Back to dashboard
        </button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <Building2 size={15} />
              </span>

              <p className="text-sm font-semibold text-emerald-700">
                Venue Management
              </p>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
              Add New Turf
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Create your venue listing and help customers discover
              your turf for their next game.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-sm sm:flex">
            <ShieldCheck size={16} className="text-emerald-600" />
            Owner listing
          </div>
        </div>
      </AnimatedSection>

      {/* Approval Notice */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        delay={0.04}
        className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5"
      >
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Clock3 size={19} />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold text-amber-900">
            Listing review and approval
          </h2>

          <p className="mt-1 text-sm leading-6 text-amber-800">
            Your new turf will be submitted with pending status.
            Once reviewed and approved, it can become available
            to customers.
          </p>
        </div>
      </AnimatedSection>

      {/* Form */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        delay={0.07}
      >
        <form
          onSubmit={handleSubmit}
          noValidate
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="space-y-8 p-5 sm:p-7 lg:p-8">
            {/* Basic Information */}
            <FormSection
              number="01"
              icon={Building2}
              title="Basic Information"
              description="Provide the essential details of your venue."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label htmlFor="name" className={labelClass}>
                    Turf name <span className="text-red-500">*</span>
                  </label>

                  <InputWrapper>
                    <MapPin
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Mirpur Football Arena"
                      minLength={3}
                      maxLength={100}
                      required
                      disabled={loading}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "name-error" : undefined
                      }
                      className={`${inputClass} pl-11 ${
                        errors.name
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
                          : ""
                      }`}
                    />
                  </InputWrapper>

                  <FieldError>{errors.name}</FieldError>
                </div>

                <div>
                  <label htmlFor="location" className={labelClass}>
                    Area / Location <span className="text-red-500">*</span>
                  </label>

                  <InputWrapper>
                    <MapPin
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Mirpur, Dhaka"
                      required
                      disabled={loading}
                      aria-invalid={Boolean(errors.location)}
                      className={`${inputClass} pl-11 ${
                        errors.location ? "border-red-300" : ""
                      }`}
                    />
                  </InputWrapper>

                  <FieldError>{errors.location}</FieldError>
                </div>

                <div>
                  <label htmlFor="address" className={labelClass}>
                    Full address <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street, road, landmark"
                    required
                    disabled={loading}
                    aria-invalid={Boolean(errors.address)}
                    className={`${inputClass} ${
                      errors.address ? "border-red-300" : ""
                    }`}
                  />

                  <FieldError>{errors.address}</FieldError>
                </div>

                <div className="md:col-span-2">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="description" className="text-sm font-semibold text-slate-700">
                      Description <span className="text-red-500">*</span>
                    </label>

                    <span className="text-xs text-slate-400">
                      {formData.description.length}/2000
                    </span>
                  </div>

                  <div className="relative">
                    <FileText
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400"
                    />

                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe the playing surface, environment, facilities, and what makes your venue suitable for customers..."
                      rows={5}
                      minLength={20}
                      maxLength={2000}
                      required
                      disabled={loading}
                      aria-invalid={Boolean(errors.description)}
                      className={`${inputClass} min-h-32 resize-y py-3 pl-11 ${
                        errors.description ? "border-red-300" : ""
                      }`}
                    />
                  </div>

                  <FieldError>{errors.description}</FieldError>
                </div>
              </div>
            </FormSection>

            <div className="border-t border-slate-100" />

            {/* Venue Image */}
            <FormSection
              number="02"
              icon={ImageIcon}
              title="Venue Image"
              description="Add a clear image that represents your turf."
            >
              <label htmlFor="image" className={labelClass}>
                Image URL <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <ImageIcon
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="image"
                  name="image"
                  type="url"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/turf-image.jpg"
                  required
                  disabled={loading}
                  aria-invalid={Boolean(errors.image)}
                  className={`${inputClass} pl-11 ${
                    errors.image ? "border-red-300" : ""
                  }`}
                />
              </div>

              <FieldError>{errors.image}</FieldError>

              {previewUrl && !errors.image && (
                <div className="relative mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  {!imageError ? (
                    <>
                      <img
                        src={previewUrl}
                        alt="Turf image preview"
                        onError={() => setImageError(true)}
                        onLoad={() => setImageError(false)}
                        className="h-52 w-full object-cover sm:h-64"
                      />

                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-4">
                        <p className="text-xs font-semibold text-white">
                          Image Preview
                        </p>
                      </div>
                    </>
                  ) : (
                    <div
                      role="status"
                      className="flex min-h-44 flex-col items-center justify-center gap-2 px-4 text-center text-sm text-slate-500"
                    >
                      <AlertCircle size={25} />
                      <p className="font-medium">
                        Image preview unavailable
                      </p>
                      <p className="text-xs">
                        Please check the image URL.
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={loading}
                    aria-label="Remove image"
                    className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-xl bg-black/60 text-white backdrop-blur-sm transition hover:bg-black/80"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              <p className="mt-2 text-xs leading-5 text-slate-400">
                Use a publicly accessible HTTP or HTTPS image URL.
              </p>
            </FormSection>

            <div className="border-t border-slate-100" />

            {/* Pricing */}
            <FormSection
              number="03"
              icon={Banknote}
              title="Pricing and Capacity"
              description="Set your hourly rate and maximum player capacity."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="pricePerHour"
                    className={labelClass}
                  >
                    Price per hour (BDT){" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Banknote
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="pricePerHour"
                      name="pricePerHour"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={formData.pricePerHour}
                      onChange={handleChange}
                      placeholder="1500"
                      required
                      disabled={loading}
                      aria-invalid={Boolean(errors.pricePerHour)}
                      className={`${inputClass} pl-11 ${
                        errors.pricePerHour ? "border-red-300" : ""
                      }`}
                    />
                  </div>

                  <FieldError>{errors.pricePerHour}</FieldError>

                  {formData.pricePerHour !== "" &&
                    Number.isFinite(Number(formData.pricePerHour)) &&
                    Number(formData.pricePerHour) > 0 && (
                      <p className="mt-2 text-xs font-semibold text-emerald-600">
                        ৳
                        {Number(
                          formData.pricePerHour
                        ).toLocaleString("en-BD")}{" "}
                        / hour
                      </p>
                    )}
                </div>

                <div>
                  <label htmlFor="capacity" className={labelClass}>
                    Player capacity{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Users
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="capacity"
                      name="capacity"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={formData.capacity}
                      onChange={handleChange}
                      placeholder="10"
                      required
                      disabled={loading}
                      aria-invalid={Boolean(errors.capacity)}
                      className={`${inputClass} pl-11 ${
                        errors.capacity ? "border-red-300" : ""
                      }`}
                    />
                  </div>

                  <FieldError>{errors.capacity}</FieldError>
                </div>
              </div>
            </FormSection>

            <div className="border-t border-slate-100" />

            {/* Operating Hours */}
            <FormSection
              number="04"
              icon={Clock}
              title="Operating Hours"
              description="Specify the daily availability of your venue."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="openingTime" className={labelClass}>
                    Opening time{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Clock
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="openingTime"
                      name="openingTime"
                      type="time"
                      value={formData.openingTime}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      aria-invalid={Boolean(errors.hours)}
                      className={`${inputClass} pl-11 ${
                        errors.hours ? "border-red-300" : ""
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="closingTime" className={labelClass}>
                    Closing time{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Clock
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="closingTime"
                      name="closingTime"
                      type="time"
                      value={formData.closingTime}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      aria-invalid={Boolean(errors.hours)}
                      className={`${inputClass} pl-11 ${
                        errors.hours ? "border-red-300" : ""
                      }`}
                    />
                  </div>
                </div>
              </div>

              <FieldError>{errors.hours}</FieldError>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3.5">
                <AlertCircle
                  size={16}
                  className="mt-0.5 shrink-0 text-slate-400"
                />

                <p className="text-xs leading-5 text-slate-500">
                  Currently, the form supports same-day operating
                  hours. Overnight schedules require additional
                  booking logic.
                </p>
              </div>
            </FormSection>

            <div className="border-t border-slate-100" />

            {/* Facilities */}
            <FormSection
              number="05"
              icon={Sparkles}
              title="Available Facilities"
              description="Highlight the amenities customers can access."
            >
              <label htmlFor="facilities" className={labelClass}>
                Facilities and amenities
              </label>

              <input
                id="facilities"
                name="facilities"
                value={formData.facilities}
                onChange={handleChange}
                placeholder="Parking, Floodlights, Changing Room, Washroom"
                disabled={loading}
                className={inputClass}
              />

              <p className="mt-2 text-xs text-slate-400">
                Separate each facility with a comma.
              </p>

              {facilities.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-slate-500">
                    Facilities preview
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {facilities.map((facility) => (
                      <span
                        key={facility.toLowerCase()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                      >
                        <CheckCircle2 size={13} />
                        {facility}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </FormSection>
          </div>

          {/* Form Footer */}
          <footer className="border-t border-slate-100 bg-slate-50/80 px-5 py-5 sm:px-7 lg:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-2">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />

                <p className="text-xs leading-5 text-slate-500">
                  Please verify all information before submitting
                  your turf listing.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() =>
                    navigate("/owner-dashboard/turfs")
                  }
                  disabled={loading}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Submit Turf
                    </>
                  )}
                </button>
              </div>
            </div>
          </footer>
        </form>
      </AnimatedSection>

      {/* Bottom Information */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        delay={0.1}
        className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4"
      >
        <CheckCircle2
          size={19}
          className="mt-0.5 shrink-0 text-emerald-600"
        />

        <div>
          <p className="text-sm font-semibold text-emerald-900">
            What happens next?
          </p>

          <p className="mt-1 text-xs leading-5 text-emerald-800 sm:text-sm">
            After submission, your listing will appear in My Turfs
            with a pending status. You can manage the listing and
            monitor its approval status from your owner dashboard.
          </p>
        </div>
      </AnimatedSection>
    </main>
  );
};

export default AddTurf;