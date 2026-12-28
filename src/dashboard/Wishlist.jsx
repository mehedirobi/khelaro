import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Heart,
  MapPin,
  Star,
  ArrowUpRight,
  ArrowLeft,
  Loader2,
  RefreshCw,
  Trash2,
  CalendarDays,
  Sparkles,
  CircleAlert,
  Search,
  X,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Swal from "sweetalert2";

import useAuth from "../hooks/useAuth";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const FALLBACK_IMAGE =
  "https://placehold.co/800x600?text=No+Turf+Image";

const FOCUS_CLASS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2";

// --------------------------------------------------
// Utilities
// --------------------------------------------------

const formatPrice = (price) => {
  const value = Number(price);

  if (!Number.isFinite(value) || value < 0) return "N/A";

  return value.toLocaleString("en-BD");
};

const getRating = (rating) => {
  const value = Number(rating);

  return Number.isFinite(value) && value > 0
    ? value.toFixed(1)
    : "New";
};

const normalizeTurf = (item) => {
  if (!item || typeof item !== "object") return null;

  const turf =
    item.turf && typeof item.turf === "object"
      ? item.turf
      : item;

  const rawId =
    item.turfId ||
    item.turf?._id ||
    item.turf?.id ||
    item._id ||
    item.id;

  const turfId =
    typeof rawId === "object"
      ? String(rawId._id || rawId.id || "")
      : String(rawId || "");

  if (!turfId.trim()) return null;

  const facilities = [
    turf.facilities,
    turf.amenities,
    turf.features,
  ].find(Array.isArray) || [];

  return {
    wishlistId: String(item._id || item.wishlistId || ""),
    turfId: turfId.trim(),
    name: turf.name || "",
    image: turf.image || "",
    location: turf.location || turf.area || "",
    sport: turf.sport || "Sports Turf",
    surface: turf.surface || "",
    size: turf.size || "",
    price: turf.price ?? 0,
    rating: turf.rating ?? null,
    reviews: turf.reviews ?? 0,
    facilities,
  };
};

const getFacilities = (turf) =>
  (Array.isArray(turf.facilities) ? turf.facilities : [])
    .map((facility) => {
      if (typeof facility === "string") return facility;

      return facility?.name || facility?.title || "";
    })
    .filter(Boolean);

const getErrorMessage = (error, fallback) =>
  error instanceof Error && error.message
    ? error.message
    : fallback;

// --------------------------------------------------
// Animation Variants
// --------------------------------------------------

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.97,
    transition: { duration: 0.2 },
  },
};

// --------------------------------------------------
// Skeleton Card
// --------------------------------------------------

const WishlistSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
    <div className="aspect-[16/10] animate-pulse bg-slate-100" />

    <div className="space-y-4 p-5">
      <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
      <div className="h-5 w-3/4 animate-pulse rounded bg-slate-100" />
      <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />

      <div className="flex gap-2">
        <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
        <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
      </div>

      <div className="h-px bg-slate-100" />

      <div className="flex items-center justify-between">
        <div className="h-8 w-24 animate-pulse rounded bg-slate-100" />
        <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-100" />
      </div>
    </div>
  </div>
);

// --------------------------------------------------
// Wishlist Card
// --------------------------------------------------

const WishlistCard = ({
  turf,
  onRemove,
  isRemoving,
  reduceMotion,
}) => {
  const [imageError, setImageError] = useState(false);

  const {
    turfId,
    name,
    image,
    location,
    sport,
    surface,
    size,
    price,
    rating,
    reviews,
  } = turf;

  const turfName = name || "Unnamed Turf";
  const facilities = getFacilities(turf);

  const imageUrl =
    !imageError && typeof image === "string" && image.trim()
      ? image.trim()
      : FALLBACK_IMAGE;

  const displayRating = getRating(rating);

  return (
    <motion.article
      layout={!reduceMotion}
      variants={reduceMotion ? undefined : itemVariants}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      exit={reduceMotion ? { opacity: 0 } : "exit"}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -5,
              transition: { duration: 0.2 },
            }
      }
      className="
        group flex h-full flex-col overflow-hidden
        rounded-2xl border border-slate-200/80
        bg-white shadow-sm
        transition-shadow duration-300
        hover:border-green-200 hover:shadow-xl
        hover:shadow-slate-200/50
      "
    >
      {/* Image */}
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-slate-100">
        <img
          src={imageUrl}
          alt={turfName}
          loading="lazy"
          decoding="async"
          onError={() => setImageError(true)}
          className="
            h-full w-full object-cover
            transition-transform duration-700 ease-out
            group-hover:scale-105
            motion-reduce:transition-none
          "
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10"
        />

        {/* Sport */}
        <span className="
          absolute left-4 top-4 inline-flex max-w-[65%]
          items-center truncate rounded-full
          border border-white/50 bg-white/95
          px-3 py-1.5 text-[11px] font-semibold
          text-slate-800 shadow-sm backdrop-blur
        ">
          {sport}
        </span>

        {/* Remove */}
        <button
          type="button"
          onClick={() => onRemove(turfId, turfName)}
          disabled={isRemoving}
          aria-label={`Remove ${turfName} from wishlist`}
          title="Remove from wishlist"
          className={`
            absolute right-4 top-4
            flex h-10 w-10 items-center justify-center
            rounded-full border border-white/60
            bg-white/95 text-red-500 shadow-sm
            backdrop-blur transition-all duration-200
            hover:scale-105 hover:bg-red-50 hover:text-red-600
            disabled:cursor-not-allowed disabled:opacity-60
            ${FOCUS_CLASS}
          `}
        >
          {isRemoving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Heart size={18} fill="currentColor" />
          )}
        </button>

        {/* Rating */}
        <div className="
          absolute bottom-4 left-4
          inline-flex items-center gap-1.5
          rounded-lg bg-black/55 px-2.5 py-1.5
          text-xs font-semibold text-white backdrop-blur-md
        ">
          <Star
            size={13}
            fill={displayRating !== "New" ? "currentColor" : "none"}
            className="text-amber-400"
          />

          <span>{displayRating}</span>

          {Number(reviews) > 0 && (
            <span className="font-normal text-white/70">
              ({reviews})
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-green-700">
            {sport}
          </p>

          <h2
            title={turfName}
            className="mt-1.5 line-clamp-1 text-lg font-bold tracking-tight text-slate-900"
          >
            {turfName}
          </h2>
        </div>

        {/* Location */}
        <div className="mt-3 flex items-start gap-2 text-sm text-slate-500">
          <MapPin
            size={15}
            className="mt-0.5 shrink-0 text-green-600"
            aria-hidden="true"
          />

          <span className="line-clamp-2">
            {location || "Location unavailable"}
          </span>
        </div>

        {/* Features */}
        <div className="mt-4 flex min-h-7 flex-wrap gap-2">
          {size && (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-slate-600">
              {size}
            </span>
          )}

          {surface && (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-slate-600">
              {surface}
            </span>
          )}

          {facilities.slice(0, 2).map((facility, index) => (
            <span
              key={`${facility}-${index}`}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-slate-600"
            >
              {facility}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-auto pt-5">
          <div className="mb-4 h-px bg-slate-100" />

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-400">
                Starting from
              </p>

              <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                ৳{formatPrice(price)}
                <span className="ml-1 text-xs font-normal text-slate-400">
                  / hour
                </span>
              </p>
            </div>

            <Link
              to={`/turfs/${encodeURIComponent(turfId)}`}
              aria-label={`View ${turfName} details`}
              className={`
                inline-flex h-10 shrink-0 items-center gap-2
                rounded-xl bg-green-700 px-4
                text-xs font-semibold text-white
                shadow-sm transition-all duration-200
                hover:bg-green-800 hover:shadow-md
                ${FOCUS_CLASS}
              `}
            >
              View Details
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

// --------------------------------------------------
// Empty State
// --------------------------------------------------

const EmptyState = ({ hasSearch, onClear }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="
      rounded-3xl border border-slate-200/80
      bg-white px-6 py-16 text-center
      shadow-sm sm:px-10 sm:py-20
    "
  >
    <div className="
      mx-auto flex h-20 w-20 items-center
      justify-center rounded-3xl
      border border-green-100 bg-green-50
      text-green-700
    ">
      {hasSearch ? (
        <Search size={32} strokeWidth={1.7} />
      ) : (
        <Heart size={34} strokeWidth={1.7} />
      )}
    </div>

    <div className="mt-6 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-green-700">
      <Sparkles size={13} />
      {hasSearch ? "Search results" : "Your saved collection"}
    </div>

    <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
      {hasSearch ? "No matching turfs found" : "Your wishlist is empty"}
    </h2>

    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
      {hasSearch
        ? "Try another turf name, location or sport to find what you're looking for."
        : "You haven't saved any turfs yet. Explore available sports venues and add your favorites to find them easily whenever you're ready to play."}
    </p>

    {hasSearch ? (
      <button
        type="button"
        onClick={onClear}
        className={`
          mt-7 inline-flex h-11 items-center gap-2
          rounded-xl border border-slate-200
          px-5 text-sm font-semibold text-slate-600
          transition hover:border-green-200 hover:bg-green-50
          hover:text-green-700 ${FOCUS_CLASS}
        `}
      >
        <X size={16} />
        Clear search
      </button>
    ) : (
      <Link
        to="/turfs"
        className={`
          mt-7 inline-flex h-11 items-center gap-2
          rounded-xl bg-green-700 px-5
          text-sm font-semibold text-white
          shadow-sm transition-all
          hover:-translate-y-0.5 hover:bg-green-800
          hover:shadow-lg hover:shadow-green-700/15
          ${FOCUS_CLASS}
        `}
      >
        <CalendarDays size={17} />
        Explore Turfs
        <ArrowUpRight size={16} />
      </Link>
    )}
  </motion.div>
);

// --------------------------------------------------
// Main Wishlist
// --------------------------------------------------

const Wishlist = () => {
  const { currentUser } = useAuth();
  const reduceMotion = useReducedMotion();

  const [wishlistTurfs, setWishlistTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const userEmail = currentUser?.email?.trim().toLowerCase() || "";

  // ------------------------------------------------
  // Fetch Wishlist
  // ------------------------------------------------

  useEffect(() => {
    const controller = new AbortController();

    const fetchWishlist = async () => {
      if (!userEmail) {
        setWishlistTurfs([]);
        setLoading(false);
        setError("");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/wishlist/${encodeURIComponent(userEmail)}`,
          {
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data?.message || "Failed to load your wishlist."
          );
        }

        const items = Array.isArray(data)
          ? data
          : Array.isArray(data?.wishlist)
            ? data.wishlist
            : Array.isArray(data?.data)
              ? data.data
              : [];

        const normalizedItems = items
          .map(normalizeTurf)
          .filter(Boolean);

        // Resolve incomplete turf information.
        const resolvedItems = await Promise.all(
          normalizedItems.map(async (item) => {
            if (item.name) return item;

            try {
              const turfResponse = await fetch(
                `${API_URL}/turfs/${encodeURIComponent(item.turfId)}`,
                {
                  signal: controller.signal,
                  headers: {
                    Accept: "application/json",
                  },
                }
              );

              if (!turfResponse.ok) return item;

              const turfData = await turfResponse
                .json()
                .catch(() => ({}));

              const turf =
                turfData?.turf ||
                turfData?.data ||
                turfData;

              if (
                !turf ||
                typeof turf !== "object" ||
                Array.isArray(turf)
              ) {
                return item;
              }

              return {
                ...item,
                name: turf.name || "Unnamed Turf",
                image: turf.image || "",
                location: turf.location || turf.area || "",
                sport: turf.sport || "Sports Turf",
                surface: turf.surface || "",
                size: turf.size || "",
                price: turf.price ?? 0,
                rating: turf.rating ?? null,
                reviews: turf.reviews ?? 0,
                facilities:
                  turf.facilities ||
                  turf.amenities ||
                  turf.features ||
                  [],
              };
            } catch (fetchError) {
              if (fetchError.name === "AbortError") {
                throw fetchError;
              }

              console.error(
                `Failed to resolve turf ${item.turfId}:`,
                fetchError
              );

              return item;
            }
          })
        );

        if (!controller.signal.aborted) {
          setWishlistTurfs(resolvedItems);
        }
      } catch (fetchError) {
        if (fetchError.name === "AbortError") return;

        console.error("Wishlist fetch error:", fetchError);

        setError(
          getErrorMessage(
            fetchError,
            "Failed to load your wishlist."
          )
        );

        setWishlistTurfs([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchWishlist();

    return () => controller.abort();
  }, [userEmail, retryKey]);

  // ------------------------------------------------
  // Search
  // ------------------------------------------------

  const filteredTurfs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return wishlistTurfs;

    return wishlistTurfs.filter((turf) => {
      const searchableText = [
        turf.name,
        turf.location,
        turf.area,
        turf.sport,
        turf.surface,
        turf.size,
        ...getFacilities(turf),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [wishlistTurfs, search]);

  // ------------------------------------------------
  // Remove Turf
  // ------------------------------------------------

  const handleRemove = useCallback(
    async (turfId, turfName) => {
      if (!userEmail || !turfId || removingId) return;

      const result = await Swal.fire({
        title: "Remove from wishlist?",
        text: `Remove ${turfName} from your saved turfs?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, remove",
        cancelButtonText: "Keep it",
        confirmButtonColor: "#c23630",
        cancelButtonColor: "#536176",
        reverseButtons: true,
        focusCancel: true,
      });

      if (!result.isConfirmed) return;

      try {
        setRemovingId(String(turfId));

        const response = await fetch(
          `${API_URL}/wishlist/${encodeURIComponent(userEmail)}/${encodeURIComponent(turfId)}`,
          {
            method: "DELETE",
            headers: {
              Accept: "application/json",
            },
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "Failed to remove turf from wishlist."
          );
        }

        setWishlistTurfs((previous) =>
          previous.filter(
            (turf) => turf.turfId !== String(turfId)
          )
        );

        await Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Removed from wishlist",
          showConfirmButton: false,
          timer: 1600,
          timerProgressBar: true,
        });
      } catch (removeError) {
        console.error("Remove wishlist error:", removeError);

        await Swal.fire({
          icon: "error",
          title: "Unable to remove turf",
          text: getErrorMessage(
            removeError,
            "Please try again."
          ),
          confirmButtonColor: "#166534",
        });
      } finally {
        setRemovingId("");
      }
    },
    [userEmail, removingId]
  );

  const handleClearSearch = () => setSearch("");

  // ------------------------------------------------
  // Render
  // ------------------------------------------------

  return (
    <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
      {/* Page Header */}
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        {/* Back Navigation */}
        <Link
          to="/dashboard"
          className={`
            group inline-flex items-center gap-2
            rounded-lg text-xs font-semibold
            text-slate-500 transition-colors
            hover:text-green-700 ${FOCUS_CLASS}
          `}
        >
          <ArrowLeft
            size={15}
            className="transition-transform duration-200 group-hover:-translate-x-1"
          />
          Back to Dashboard
        </Link>

        <div className="
          mt-6 flex flex-col gap-5
          sm:flex-row sm:items-end sm:justify-between
        ">
          <div className="min-w-0">
            <div className="
              inline-flex items-center gap-2
              rounded-full border border-green-100
              bg-green-50 px-3 py-1.5
              text-[10px] font-bold uppercase
              tracking-[0.13em] text-green-800
            ">
              <Heart size={13} fill="currentColor" />
              Saved Turfs
            </div>

            <h1 className="
              mt-4 text-2xl font-extrabold
              tracking-tight text-slate-900
              sm:text-3xl lg:text-4xl
            ">
              Your Wishlist
            </h1>

            <p className="
              mt-2 max-w-xl text-sm leading-6
              text-slate-500 sm:text-[15px]
            ">
              Keep your favorite sports venues close.
              Find, compare and book your preferred turfs
              whenever you're ready to play.
            </p>
          </div>

          {/* Wishlist Count */}
          <div className="
            flex w-fit shrink-0 items-center gap-3
            rounded-2xl border border-slate-200/80
            bg-white px-4 py-3 shadow-sm
          ">
            <div className="
              flex h-10 w-10 items-center
              justify-center rounded-xl
              bg-green-50 text-green-700
            ">
              <Heart size={19} />
            </div>

            <div>
              <p className="text-xl font-bold leading-none text-slate-900">
                {loading ? "—" : wishlistTurfs.length}
              </p>

              <p className="mt-1 text-[11px] font-medium text-slate-500">
                {wishlistTurfs.length === 1
                  ? "Saved turf"
                  : "Saved turfs"}
              </p>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Search and Collection Toolbar */}
      {!loading && !error && wishlistTurfs.length > 0 && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="
            mb-6 rounded-2xl border
            border-slate-200/80 bg-white
            p-4 shadow-sm sm:p-5
          "
        >
          <div className="
            flex flex-col gap-4
            sm:flex-row sm:items-center
            sm:justify-between
          ">
            <div className="flex items-center gap-3">
              <div className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-green-50 text-green-700
              ">
                <SlidersHorizontal size={18} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Saved Collection
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  Manage your favorite turfs.
                </p>
              </div>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                aria-hidden="true"
                className="
                  pointer-events-none absolute
                  left-3.5 top-1/2 -translate-y-1/2
                  text-slate-400
                "
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search saved turfs..."
                aria-label="Search saved turfs"
                className={`
                  h-11 w-full rounded-xl
                  border border-slate-200
                  bg-slate-50 pl-10 pr-10
                  text-sm text-slate-900 outline-none
                  transition-all placeholder:text-slate-400
                  hover:border-slate-300
                  focus:border-green-500 focus:bg-white
                  focus:ring-4 focus:ring-green-500/10
                  ${FOCUS_CLASS}
                `}
              />

              {search && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2 rounded-md
                    p-1 text-slate-400
                    transition hover:bg-slate-100
                    hover:text-slate-700
                  "
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div className="
            mt-4 flex flex-wrap items-center
            justify-between gap-2 border-t
            border-slate-100 pt-3
          ">
            <p className="text-xs text-slate-400">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredTurfs.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {wishlistTurfs.length}
              </span>{" "}
              saved turfs
            </p>

            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="
                  inline-flex items-center gap-1.5
                  text-xs font-semibold text-green-700
                  transition hover:text-green-800
                "
              >
                <X size={13} />
                Clear search
              </button>
            )}
          </div>
        </motion.section>
      )}

      {/* Loading State */}
      {loading && (
        <section aria-label="Loading wishlist" aria-busy="true">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <WishlistSkeleton key={index} />
            ))}
          </div>

          <p className="
            mt-7 flex items-center justify-center
            gap-2 text-xs font-medium text-slate-500
          ">
            <Loader2
              size={15}
              className="animate-spin text-green-600"
            />
            Loading your saved turfs...
          </p>
        </section>
      )}

      {/* Error State */}
      {!loading && error && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="
            mx-auto max-w-lg rounded-2xl
            border border-red-100 bg-white
            px-6 py-12 text-center shadow-sm
          "
        >
          <div className="
            mx-auto flex h-14 w-14
            items-center justify-center
            rounded-2xl bg-red-50 text-red-500
          ">
            <CircleAlert size={25} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Unable to load wishlist
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            className={`
              mt-6 inline-flex h-11 items-center
              gap-2 rounded-xl bg-green-700
              px-5 text-sm font-semibold text-white
              transition hover:bg-green-800
              ${FOCUS_CLASS}
            `}
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </motion.div>
      )}

      {/* Wishlist Grid */}
      {!loading && !error && filteredTurfs.length > 0 && (
        <section aria-label="Your saved turfs">
          <motion.div
            variants={reduceMotion ? undefined : containerVariants}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            className="
              grid items-stretch gap-5
              sm:grid-cols-2 xl:grid-cols-3
              2xl:gap-6
            "
          >
            <AnimatePresence mode="popLayout">
              {filteredTurfs.map((turf) => (
                <WishlistCard
                  key={turf.wishlistId || turf.turfId}
                  turf={turf}
                  onRemove={handleRemove}
                  isRemoving={removingId === turf.turfId}
                  reduceMotion={reduceMotion}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </section>
      )}

      {/* Empty / No Search Results */}
      {!loading && !error && filteredTurfs.length === 0 && (
        <EmptyState
          hasSearch={wishlistTurfs.length > 0}
          onClear={handleClearSearch}
        />
      )}

      {/* Explore More */}
      {!loading && !error && wishlistTurfs.length > 0 && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="
            mt-8 flex flex-col items-center
            justify-between gap-3 rounded-2xl
            border border-slate-200/80
            bg-white px-5 py-4 shadow-sm
            sm:flex-row
          "
        >
          <div className="flex items-center gap-3">
            <div className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl bg-green-50 text-green-700
            ">
              <Sparkles size={18} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900">
                Looking for more options?
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                Discover more sports venues around you.
              </p>
            </div>
          </div>

          <Link
            to="/turfs"
            className={`
              inline-flex h-10 shrink-0
              items-center gap-2 rounded-xl
              border border-green-100 bg-green-50
              px-4 text-xs font-bold text-green-800
              transition-all hover:border-green-700
              hover:bg-green-700 hover:text-white
              ${FOCUS_CLASS}
            `}
          >
            Explore Turfs
            <ArrowRight size={15} />
          </Link>
        </motion.div>
      )}
    </main>
  );
};

export default Wishlist;