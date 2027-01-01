
import { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  MapPin,
  Image as ImageIcon,
  Users,
  Clock,
  Banknote,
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
  Upload,
  Link as LinkIcon,
  Trophy,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthContext from "../contexts/AuthContext";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const MAX_IMAGE_SIZE = 1 * 1024 * 1024;

const SPORTS_OPTIONS = [
  "Football",
  "Cricket",
  "Badminton",
  "Basketball",
  "Other",
];

const INITIAL_FORM = {
  name: "",
  location: "",
  address: "",
  description: "",
  image: "",
  sports: "",
  pricePerHour: "",
  capacity: "",
  openingTime: "08:00",
  closingTime: "23:00",
  facilities: "",
};

const inputClass =
  "block min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const revealVariants = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const AnimatedSection = ({
  children,
  className = "",
  reducedMotion = false,
}) => (
  <motion.section
    initial={reducedMotion ? false : "hidden"}
    whileInView={reducedMotion ? undefined : "visible"}
    viewport={{ once: true, amount: 0.08 }}
    variants={revealVariants}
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
      <AlertCircle size={13} />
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

      <div>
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

const AddTurf = () => {
  const navigate = useNavigate();

  const { currentUser } = useContext(AuthContext) || {};

  const shouldReduceMotion = useReducedMotion();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageMode, setImageMode] = useState("url");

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

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => {
      const next = { ...previous };
      delete next[name];

      if (name === "openingTime" || name === "closingTime") {
        delete next.hours;
      }

      return next;
    });

    if (name === "image") {
      setImageError(false);
    }
  };

  const isValidImageUrl = (value) => {
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol);
    } catch {
      return false;
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image size must be less than 1 MB.");
      event.target.value = "";
      return;
    }

    setImageLoading(true);
    setImageError(false);

    const reader = new FileReader();

    reader.onload = () => {
      const image = new window.Image();

      image.onload = () => {
        if (typeof reader.result !== "string") {
          setImageLoading(false);
          toast.error("Invalid image file.");
          return;
        }

        setFormData((previous) => ({
          ...previous,
          image: reader.result,
        }));

        setErrors((previous) => {
          const next = { ...previous };
          delete next.image;
          return next;
        });

        setImageLoading(false);
        toast.success("Image selected successfully.");
      };

      image.onerror = () => {
        setImageLoading(false);
        toast.error("Unable to read this image.");
      };

      image.src = reader.result;
    };

    reader.onerror = () => {
      setImageLoading(false);
      toast.error("Failed to read image.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const validateForm = () => {
    const nextErrors = {};

    const name = formData.name.trim();
    const location = formData.location.trim();
    const address = formData.address.trim();
    const image = formData.image.trim();

    if (name.length < 3) {
      nextErrors.name = "Enter a valid turf name.";
    } else if (name.length > 100) {
      nextErrors.name = "Maximum 100 characters allowed.";
    }

    if (!location) {
      nextErrors.location = "Location is required.";
    }

    if (!address) {
      nextErrors.address = "Full address is required.";
    }

    if (!formData.sports) {
      nextErrors.sports = "Please select a sport.";
    }

    if (!image) {
      nextErrors.image = "Please provide a turf image.";
    } else if (
      !image.startsWith("data:image/") &&
      !isValidImageUrl(image)
    ) {
      nextErrors.image = "Enter a valid HTTP/HTTPS image URL.";
    }

    const price = Number(formData.pricePerHour);
    const capacity = Number(formData.capacity);

    if (
      formData.pricePerHour.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      nextErrors.pricePerHour = "Enter a valid price.";
    }

    if (
      formData.capacity.trim() === "" ||
      !Number.isInteger(capacity) ||
      capacity < 1
    ) {
      nextErrors.capacity = "Enter a valid player capacity.";
    }

    if (!formData.openingTime || !formData.closingTime) {
      nextErrors.hours = "Operating hours are required.";
    } else if (formData.openingTime >= formData.closingTime) {
      nextErrors.hours =
        "Closing time must be later than opening time.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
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

  // Demo-friendly turf submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || imageLoading) return;

    if (!validateForm()) {
      toast.error("Please check the required fields.");
      return;
    }

    if (imageError) {
      toast.error("Please provide a working image.");
      return;
    }

    setLoading(true);

    try {
      // Get owner email from the logged-in app user.
      // Use a demo email if no email is available.
      const ownerEmail =
        currentUser?.email || "demo-owner@khelaro.com";

      const turfInfo = {
        name: formData.name.trim(),
        location: formData.location.trim(),
        area: formData.address.trim(),
        sport: formData.sports,
        price: Number(formData.pricePerHour),
        size: formData.capacity.trim(),
        surface: "",
        image: formData.image.trim(),
        openingTime: formData.openingTime,
        closingTime: formData.closingTime,
        description: formData.description.trim(),
        amenities: facilities,
        features: [],
        available: true,
        ownerEmail,
      };

      const response = await fetch(`${API_URL}/turfs`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(turfInfo),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.message ||
            data?.error ||
            `Failed to add turf (${response.status}).`
        );
      }

      toast.success("Turf added successfully!");

      navigate("/owner-dashboard/turfs", {
        replace: true,
      });
    } catch (error) {
      console.error("Add turf error:", error);

      toast.error(
        error?.message || "Unable to add turf. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const isSubmitting = loading;

  return (
    <main className="min-w-0 space-y-6 bg-slate-50/60 p-4 sm:p-6 lg:space-y-8 lg:p-8">

      {/* Page Header */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        className="space-y-5"
      >
        <button
          type="button"
          onClick={() => navigate("/owner-dashboard")}
          disabled={isSubmitting}
          className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <span className="flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white transition group-hover:border-emerald-200 group-hover:bg-emerald-50">
            <ArrowLeft size={16} />
          </span>
          Back to dashboard
        </button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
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
              Add your turf details and make your venue available
              to customers on Khelaro.
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-sm sm:flex">
            <ShieldCheck size={16} className="text-emerald-600" />
            Owner listing
          </div>
        </div>
      </AnimatedSection>

      {/* Approval Notice */}
      <AnimatedSection
        reducedMotion={shouldReduceMotion}
        className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5"
      >
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Clock3 size={19} />
        </div>

        <div>
          <h2 className="text-sm font-bold text-amber-900">
            Listing review and approval
          </h2>
          <p className="mt-1 text-sm leading-6 text-amber-800">
            Your turf will be submitted for admin approval.
            After approval, customers can discover and book it.
          </p>
        </div>
      </AnimatedSection>

      {/* Main Form */}
      <AnimatedSection reducedMotion={shouldReduceMotion}>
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
              description="Provide the basic details of your turf."
            >
              <div className="grid gap-5 md:grid-cols-2">

                <div className="md:col-span-2">
                  <label htmlFor="name" className={labelClass}>
                    Turf name *
                  </label>

                  <div className="relative">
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
                      maxLength={100}
                      required
                      disabled={isSubmitting}
                      className={`${inputClass} pl-11 ${
                        errors.name ? "border-red-300" : ""
                      }`}
                    />
                  </div>

                  <FieldError>{errors.name}</FieldError>
                </div>

                <div>
                  <label htmlFor="location" className={labelClass}>
                    Area / Location *
                  </label>

                  <input
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Mirpur, Dhaka"
                    required
                    disabled={isSubmitting}
                    className={inputClass}
                  />

                  <FieldError>{errors.location}</FieldError>
                </div>

                <div>
                  <label htmlFor="address" className={labelClass}>
                    Full address *
                  </label>

                  <input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street, road, landmark"
                    required
                    disabled={isSubmitting}
                    className={inputClass}
                  />

                  <FieldError>{errors.address}</FieldError>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="sports" className={labelClass}>
                    Available sport *
                  </label>

                  <div className="relative">
                    <Trophy
                      size={18}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      id="sports"
                      name="sports"
                      value={formData.sports}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                      className={`${inputClass} appearance-none pl-11`}
                    >
                      <option value="">Select a sport</option>

                      {SPORTS_OPTIONS.map((sport) => (
                        <option key={sport} value={sport}>
                          {sport}
                        </option>
                      ))}
                    </select>
                  </div>

                  <FieldError>{errors.sports}</FieldError>
                </div>

                <div className="md:col-span-2">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="description" className={labelClass}>
                      Description
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        Optional
                      </span>
                    </label>

                    <span className="text-xs text-slate-400">
                      {formData.description.length}/2000
                    </span>
                  </div>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Tell customers about your turf, playing surface, facilities and environment..."
                    rows={4}
                    maxLength={2000}
                    disabled={isSubmitting}
                    className={`${inputClass} min-h-28 resize-y py-3`}
                  />
                </div>
              </div>
            </FormSection>

            <div className="border-t border-slate-100" />

            {/* Image Section */}
            <FormSection
              number="02"
              icon={ImageIcon}
              title="Turf Image"
              description="Upload an image or paste an image URL."
            >
              <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setImageMode("url");
                    handleRemoveImage();
                  }}
                  disabled={isSubmitting || imageLoading}
                  className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${
                    imageMode === "url"
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <LinkIcon size={16} />
                  Image URL
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setImageMode("file");
                    handleRemoveImage();
                  }}
                  disabled={isSubmitting || imageLoading}
                  className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${
                    imageMode === "file"
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Upload size={16} />
                  Browse Image
                </button>
              </div>

              {imageMode === "url" ? (
                <div>
                  <label htmlFor="image" className={labelClass}>
                    Image URL *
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
                      disabled={isSubmitting}
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="imageFile" className={labelClass}>
                    Select image from device *
                  </label>

                  <label
                    htmlFor="imageFile"
                    className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-5 py-9 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40"
                  >
                    <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                      <Upload size={22} />
                    </div>

                    <p className="text-sm font-bold text-slate-800">
                      Click to browse an image
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      JPG, PNG, WEBP or other image formats
                    </p>

                    <p className="mt-2 text-xs font-medium text-emerald-600">
                      Maximum file size: 1 MB
                    </p>

                    <input
                      id="imageFile"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={isSubmitting || imageLoading}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}

              <FieldError>{errors.image}</FieldError>

              {imageLoading && (
                <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-slate-50 p-6 text-sm text-slate-500">
                  <LoaderCircle size={18} className="animate-spin" />
                  Processing image...
                </div>
              )}

              {previewUrl && (
                <div className="relative mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  {!imageError ? (
                    <>
                      <img
                        src={previewUrl}
                        alt="Turf preview"
                        onError={() => setImageError(true)}
                        onLoad={() => setImageError(false)}
                        className="h-52 w-full object-cover sm:h-64"
                      />

                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                        <p className="text-xs font-semibold text-white">
                          Image Preview
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex min-h-44 flex-col items-center justify-center gap-2 px-4 text-center text-sm text-red-500">
                      <AlertCircle size={25} />
                      <p className="font-semibold">
                        Image preview unavailable
                      </p>
                      <p className="text-xs text-slate-500">
                        Check the URL or select another image.
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={isSubmitting}
                    aria-label="Remove image"
                    className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-xl bg-black/60 text-white transition hover:bg-red-600"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              <p className="mt-3 text-xs leading-5 text-slate-400">
                Use a publicly accessible image URL or select an image
                from your device.
              </p>
            </FormSection>

            <div className="border-t border-slate-100" />

            {/* Pricing */}
            <FormSection
              number="03"
              icon={Banknote}
              title="Pricing and Capacity"
              description="Set your hourly rate and player capacity."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="pricePerHour" className={labelClass}>
                    Price per hour (BDT) *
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
                      min="0"
                      step="any"
                      inputMode="decimal"
                      value={formData.pricePerHour}
                      onChange={handleChange}
                      placeholder="1500"
                      required
                      disabled={isSubmitting}
                      className={`${inputClass} pl-11`}
                    />
                  </div>

                  <FieldError>{errors.pricePerHour}</FieldError>
                </div>

                <div>
                  <label htmlFor="capacity" className={labelClass}>
                    Player capacity *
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
                      disabled={isSubmitting}
                      className={`${inputClass} pl-11`}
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
              description="Set your turf's daily opening and closing times."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="openingTime" className={labelClass}>
                    Opening time *
                  </label>

                  <input
                    id="openingTime"
                    name="openingTime"
                    type="time"
                    value={formData.openingTime}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="closingTime" className={labelClass}>
                    Closing time *
                  </label>

                  <input
                    id="closingTime"
                    name="closingTime"
                    type="time"
                    value={formData.closingTime}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className={inputClass}
                  />
                </div>
              </div>

              <FieldError>{errors.hours}</FieldError>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3.5">
                <Clock3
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
              description="Add amenities available at your turf."
            >
              <label htmlFor="facilities" className={labelClass}>
                Facilities and amenities
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Optional
                </span>
              </label>

              <input
                id="facilities"
                name="facilities"
                value={formData.facilities}
                onChange={handleChange}
                placeholder="Parking, Floodlights, Changing Room, Washroom"
                disabled={isSubmitting}
                className={inputClass}
              />

              <p className="mt-2 text-xs text-slate-400">
                Separate facilities with commas.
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
                  Review your information before submitting.
                  Your listing will be sent for approval.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate("/owner-dashboard/turfs")}
                  disabled={isSubmitting}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting || imageLoading}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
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
            Your submitted turf will appear in My Turfs with
            pending status. After admin approval, it can become
            available for customer bookings.
          </p>
        </div>
      </AnimatedSection>
    </main>
  );
};

export default AddTurf;
