
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Camera,
  Save,
  X,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Pencil,
  LockKeyhole,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  ImagePlus,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Swal from "sweetalert2";
import useAuth from "../hooks/useAuth";
import ScrollReveal from "../components/ScrollReveal";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const CLOUDINARY_CLOUD_NAME =
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

const UPLOAD_PRESET =
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const CLOUDINARY_URL = CLOUDINARY_CLOUD_NAME
  ? `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`
  : "";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  location: "",
  photoURL: "",
};

const SWAL_CONFIG = {
  confirmButtonColor: "#15803d",
  cancelButtonColor: "#6b7280",
  customClass: {
    popup: "rounded-2xl",
    confirmButton: "rounded-lg px-5 py-2.5",
    cancelButton: "rounded-lg px-5 py-2.5",
  },
};

const Profile = () => {
  const { currentUser, loading: authLoading } = useAuth();

  const fileInputRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [savedData, setSavedData] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [photoError, setPhotoError] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const userEmail = currentUser?.email?.trim().toLowerCase() || "";

  const isDirty = useMemo(
    () =>
      ["name", "phone", "location", "photoURL"].some(
        (key) => (formData[key] || "") !== (savedData[key] || "")
      ),
    [formData, savedData]
  );

  const profileInitial =
    formData.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const hasPhoto = Boolean(formData.photoURL) && !photoError;
  const profileLoading =
    authLoading || (Boolean(userEmail) && loading);

  // Load profile
  useEffect(() => {
    if (authLoading) return;

    if (!userEmail) {
      return;
    }

    const controller = new AbortController();

    const loadProfile = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const response = await fetch(
          `${API_URL}/users/${encodeURIComponent(userEmail)}`,
          { signal: controller.signal }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data?.message || "Failed to load profile.");
        }

        const user = data?.user || data?.data || {};

        const profile = {
          name: user.name || currentUser?.displayName || "",
          email: user.email || userEmail,
          phone: user.phone || "",
          location: user.location || "",
          photoURL: user.photoURL || currentUser?.photoURL || "",
        };

        if (controller.signal.aborted) return;

        setFormData(profile);
        setSavedData(profile);
        setPhotoError(false);
        setIsEditing(false);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Load profile error:", error);

        const fallbackProfile = {
          name: currentUser?.displayName || "",
          email: userEmail,
          phone: "",
          location: "",
          photoURL: currentUser?.photoURL || "",
        };

        setFormData(fallbackProfile);
        setSavedData(fallbackProfile);
        setLoadError(
          error.message || "Unable to load your profile information."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => controller.abort();
  }, [
    authLoading,
    userEmail,
    currentUser?.displayName,
    currentUser?.photoURL,
    retryKey,
  ]);

  // Form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Enable edit mode
  const handleEdit = () => {
    setIsEditing(true);
    setLoadError("");
  };

  // Cancel editing
  const handleCancel = async () => {
    if (isDirty) {
      const result = await Swal.fire({
        ...SWAL_CONFIG,
        icon: "warning",
        title: "Discard changes?",
        text: "Your unsaved profile changes will be lost.",
        showCancelButton: true,
        confirmButtonText: "Discard Changes",
        cancelButtonText: "Keep Editing",
      });

      if (!result.isConfirmed) return;
    }

    setFormData(savedData);
    setPhotoError(false);
    setIsEditing(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Upload profile photo
  const handleImageSelect = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    if (!isEditing) {
      input.value = "";
      return;
    }

    if (!CLOUDINARY_URL || !UPLOAD_PRESET) {
      await Swal.fire({
        ...SWAL_CONFIG,
        icon: "error",
        title: "Upload unavailable",
        text: "Cloudinary is not configured correctly.",
      });

      input.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      await Swal.fire({
        ...SWAL_CONFIG,
        icon: "warning",
        title: "Invalid image format",
        text: "Please select a JPG, PNG, or WebP image.",
      });

      input.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      await Swal.fire({
        ...SWAL_CONFIG,
        icon: "warning",
        title: "Image too large",
        text: "Please select an image smaller than 5MB.",
      });

      input.value = "";
      return;
    }

    try {
      setUploading(true);

      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("upload_preset", UPLOAD_PRESET);

      const response = await fetch(CLOUDINARY_URL, {
        method: "POST",
        body: uploadData,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.secure_url) {
        throw new Error(
          data?.error?.message || "Image upload failed."
        );
      }

      setFormData((previous) => ({
        ...previous,
        photoURL: data.secure_url,
      }));

      setPhotoError(false);
    } catch (error) {
      console.error("Image upload error:", error);

      await Swal.fire({
        ...SWAL_CONFIG,
        icon: "error",
        title: "Upload failed",
        text: error.message || "Could not upload your profile photo.",
      });
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  // Remove profile photo
  const handleRemovePhoto = () => {
    setFormData((previous) => ({
      ...previous,
      photoURL: "",
    }));

    setPhotoError(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Save profile
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!userEmail || saving || uploading || !isEditing) return;

    const name = formData.name.trim();
    const phone = formData.phone.trim();
    const location = formData.location.trim();

    if (!name) {
      await Swal.fire({
        ...SWAL_CONFIG,
        icon: "warning",
        title: "Name required",
        text: "Please enter your full name.",
      });

      return;
    }

    if (phone && !/^[+()\d\s-]{7,20}$/.test(phone)) {
      await Swal.fire({
        ...SWAL_CONFIG,
        icon: "warning",
        title: "Invalid phone number",
        text: "Please enter a valid phone number.",
      });

      return;
    }

    try {
      setSaving(true);

      const payload = {
        name,
        phone,
        location,
        photoURL: formData.photoURL,
      };

      const response = await fetch(
        `${API_URL}/users/${encodeURIComponent(userEmail)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message || "Failed to update profile.");
      }

      const updatedUser = data?.user || data?.data || {};

      const updatedFormData = {
        name: updatedUser.name ?? name,
        email: updatedUser.email ?? userEmail,
        phone: updatedUser.phone ?? phone,
        location: updatedUser.location ?? location,
        photoURL: updatedUser.photoURL ?? formData.photoURL,
      };

      setFormData(updatedFormData);
      setSavedData(updatedFormData);
      setPhotoError(false);
      setIsEditing(false);

      // Keep local profile cache in sync.
      try {
        localStorage.setItem(
          "khelaro-user",
          JSON.stringify({
            ...updatedUser,
            ...updatedFormData,
          })
        );
      } catch (storageError) {
        console.warn("Could not update local profile cache:", storageError);
      }

      await Swal.fire({
        ...SWAL_CONFIG,
        icon: "success",
        title: "Profile updated",
        text: "Your personal information has been saved successfully.",
        timer: 1700,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Update profile error:", error);

      await Swal.fire({
        ...SWAL_CONFIG,
        icon: "error",
        title: "Update failed",
        text: error.message || "Something went wrong.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (profileLoading) {
    return <LoadingState message="Loading your profile..." />;
  }

  // Authentication state
  if (!currentUser) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center px-4 py-10">
        <ScrollReveal
          className="w-full max-w-sm rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <UserRound size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Login required
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Please sign in to access and manage your profile.
          </p>

          <Link
            to="/login"
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-green-600 px-5 text-sm font-semibold text-white transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-500/20"
          >
            Sign In
          </Link>
        </ScrollReveal>
      </main>
    );
  }

  return (
    <main
      className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-11"
    >
      {/* Page Header */}
      <ScrollReveal as="header" className="mb-8">
        <Link
          to="/turfs"
          className="group mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
        >
          <ArrowLeft
            size={17}
            className="transition-transform duration-200 group-hover:-translate-x-1"
          />
          Back to Home
        </Link>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-green-700">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              Account Settings
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl">
              My Profile
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
              Manage your personal information and keep your account details up to date.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3.5 py-2 text-xs font-semibold text-green-700">
            <ShieldCheck size={16} />
            Account Profile
          </div>
        </div>
      </ScrollReveal>

      {/* Load Error */}
      <AnimatePresence>
        {loadError && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 flex flex-col gap-3 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0 text-amber-600"
              />
              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Could not load saved profile
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-700">
                  {loadError}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRetryKey((previous) => previous + 1)}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-200 bg-white px-3 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Layout */}
      <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-7">
        {/* Profile Sidebar */}
        <ScrollReveal
          as="aside"
          className="min-w-0 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
        >
          {/* Cover */}
          <div className="relative h-28 overflow-hidden bg-gradient-to-br from-green-800 via-green-600 to-emerald-400">
            <div className="absolute -right-10 -top-20 h-48 w-48 rounded-full border border-white/15" />
            <div className="absolute -right-2 -top-14 h-36 w-36 rounded-full border border-white/15" />
            <div className="absolute -bottom-20 left-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
          </div>

          <div className="px-5 pb-6 sm:px-6">
            {/* Avatar and Photo Actions */}
            <div className="-mt-12 flex items-end justify-between gap-3">
              <motion.div
                whileHover={reduceMotion ? undefined : { scale: 1.03 }}
                className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-green-50 text-3xl font-bold text-green-700 shadow-md sm:h-28 sm:w-28"
              >
                {hasPhoto ? (
                  <img
                    src={formData.photoURL}
                    alt={`${formData.name || "User"} profile`}
                    className="h-full w-full object-cover"
                    onError={() => setPhotoError(true)}
                  />
                ) : (
                  <span>{profileInitial}</span>
                )}

                {uploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
                    <LoaderCircle size={25} className="animate-spin" />
                  </div>
                )}
              </motion.div>

              <div className="mb-1 flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageSelect}
                  className="hidden"
                  aria-label="Choose profile photo"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!isEditing || uploading || saving}
                  aria-label="Upload profile photo"
                  title={
                    isEditing
                      ? "Upload profile photo"
                      : "Enter edit mode to change your photo"
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm transition duration-200 hover:border-green-200 hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-500/15 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {uploading ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Camera size={18} />
                  )}
                </button>

                {formData.photoURL && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={!isEditing || uploading || saving}
                    aria-label="Remove profile photo"
                    title="Remove profile photo"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
            </div>

            {/* User Details */}
            <div className="mt-5">
              <h2 className="truncate text-xl font-bold tracking-tight text-gray-900">
                {formData.name || "Your Name"}
              </h2>

              <p className="mt-1 break-all text-sm text-gray-500">
                {formData.email}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                  <CheckCircle2 size={14} />
                  Active Account
                </span>

                {isEditing && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    <Pencil size={12} />
                    Editing
                  </span>
                )}
              </div>

              <p className="mt-3 text-xs leading-5 text-gray-400">
                JPG, PNG or WebP. Maximum file size: 5MB.
              </p>
            </div>

            <div className="my-6 border-t border-gray-100" />

            {/* Contact Information */}
            <div>
              <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.13em] text-gray-400">
                Contact Information
              </h3>

              <div className="space-y-5">
                <ProfileInfo
                  icon={Mail}
                  label="Email Address"
                  value={formData.email || "Not available"}
                />

                <ProfileInfo
                  icon={Phone}
                  label="Phone Number"
                  value={formData.phone || "Not provided"}
                />

                <ProfileInfo
                  icon={MapPin}
                  label="Location"
                  value={formData.location || "Not provided"}
                />
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Profile Form */}
        <ScrollReveal
          as="section"
          className="min-w-0 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
        >
          {/* Form Header */}
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-gray-900">
                Personal Information
              </h2>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                {isEditing
                  ? "Make changes to your personal information below."
                  : "View and manage your personal account details."}
              </p>
            </div>

            {!isEditing && (
              <motion.button
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                type="button"
                onClick={handleEdit}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white shadow-sm shadow-green-600/15 transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-500/20"
              >
                <Pencil size={15} />
                Edit Profile
              </motion.button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-7 p-5 sm:p-7">
              {/* Basic Details */}
              <section>
                <div className="mb-5">
                  <h3 className="text-sm font-bold text-gray-800">
                    Basic Details
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    Your name and registered email address.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField
                    id="name"
                    name="name"
                    label="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    icon={UserRound}
                    disabled={!isEditing || saving}
                    required
                    autoComplete="name"
                  />

                  <InputField
                    id="email"
                    name="email"
                    label="Email Address"
                    type="email"
                    value={formData.email}
                    icon={Mail}
                    disabled
                    autoComplete="email"
                  />
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-gray-50 px-3.5 py-3">
                  <LockKeyhole
                    size={15}
                    className="mt-0.5 shrink-0 text-gray-400"
                  />
                  <p className="text-xs leading-5 text-gray-500">
                    Your registered email address is protected and cannot be changed here.
                  </p>
                </div>
              </section>

              <div className="border-t border-gray-100" />

              {/* Contact Details */}
              <section>
                <div className="mb-5">
                  <h3 className="text-sm font-bold text-gray-800">
                    Contact Details
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    Keep your contact information up to date.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField
                    id="phone"
                    name="phone"
                    label="Phone Number"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+880 1XXXXXXXXX"
                    icon={Phone}
                    disabled={!isEditing || saving}
                    autoComplete="tel"
                  />

                  <InputField
                    id="location"
                    name="location"
                    label="Location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Dhaka, Bangladesh"
                    icon={MapPin}
                    disabled={!isEditing || saving}
                    autoComplete="address-level2"
                  />
                </div>
              </section>

              {/* Edit Mode Information */}
              <AnimatePresence>
                {isEditing && (
                  <motion.div
                    initial={
                      reduceMotion ? false : { opacity: 0, y: -20 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: 20 }}
                    className="flex items-start gap-3 rounded-xl border border-green-100 bg-green-50/70 p-4"
                  >
                    <ImagePlus
                      size={18}
                      className="mt-0.5 shrink-0 text-green-700"
                    />

                    <div>
                      <p className="text-sm font-semibold text-green-800">
                        Profile editing is enabled
                      </p>
                      <p className="mt-1 text-xs leading-5 text-green-700/80">
                        Update your information and save your changes. Your registered email address cannot be edited.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Form Footer */}
            <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div className="flex items-center gap-2">
                {isEditing ? (
                  <>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isDirty ? "bg-amber-500" : "bg-green-500"
                      }`}
                    />

                    <p className="text-xs font-medium text-gray-500">
                      {isDirty
                        ? "You have unsaved changes."
                        : "No changes made yet."}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-gray-400">
                    Your account information is up to date.
                  </p>
                )}
              </div>

              <AnimatePresence mode="wait">
                {isEditing && (
                  <motion.div
                    key="edit-actions"
                    initial={
                      reduceMotion ? false : { opacity: 0, y: -20 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: 20 }}
                    className="flex flex-col-reverse gap-2 sm:flex-row"
                  >
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={saving || uploading}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition hover:border-gray-300 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <X size={16} />
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={!isDirty || saving || uploading}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-green-600 px-5 text-sm font-semibold text-white shadow-sm shadow-green-600/10 transition duration-200 hover:bg-green-700 hover:shadow-md hover:shadow-green-600/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save Changes
                        </>
                      )}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </form>
        </ScrollReveal>
      </div>
    </main>
  );
};

// Loading State
const LoadingState = ({ message }) => (
  <main className="flex min-h-[65vh] items-center justify-center px-4 py-10">
    <div className="text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600">
        <LoaderCircle size={27} className="animate-spin" />
      </div>

      <p className="mt-4 text-sm font-semibold text-gray-700">
        {message}
      </p>

      <p className="mt-1 text-xs text-gray-400">
        Please wait a moment.
      </p>
    </div>
  </main>
);

// Profile Information
const ProfileInfo = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
      <Icon size={17} />
    </div>

    <div className="min-w-0 flex-1 pt-0.5">
      <p className="text-xs font-medium text-gray-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold leading-5 text-gray-700">
        {value}
      </p>
    </div>
  </div>
);

// Reusable Input Field
const InputField = ({
  id,
  name,
  label,
  type = "text",
  value = "",
  onChange,
  placeholder,
  icon: Icon,
  disabled = false,
  required = false,
  autoComplete = "off",
}) => (
  <div className="min-w-0">
    <label
      htmlFor={id}
      className="mb-2 block text-sm font-semibold text-gray-700"
    >
      {label}
      {required && (
        <span className="ml-1 text-red-500">*</span>
      )}
    </label>

    <div className="relative">
      <Icon
        size={17}
        aria-hidden="true"
        className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
          disabled ? "text-gray-300" : "text-gray-400"
        }`}
      />

      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        autoComplete={autoComplete}
        className={`h-12 w-full rounded-xl border pl-10 pr-4 text-sm outline-none transition-all duration-200 placeholder:text-gray-400 ${
          disabled
            ? "cursor-not-allowed border-gray-100 bg-gray-50/80 text-gray-500"
            : "border-gray-200 bg-white text-gray-900 hover:border-gray-300 focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
        }`}
      />
    </div>
  </div>
);

export default Profile;
