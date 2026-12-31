import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import ScrollReveal from "../components/ScrollReveal";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  CreditCard,
  Smartphone,
  Check,
  ShieldCheck,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  ReceiptText,
  LockKeyhole,
} from "lucide-react";
import useAuth from "../hooks/useAuth";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const SERVICE_FEE = 50;

const FALLBACK_IMAGE =
  "https://placehold.co/1200x800?text=Khelaro+Turf";

const paymentMethods = [
  {
    id: "bkash",
    name: "bKash",
    description: "Mobile financial service",
    icon: Smartphone,
    iconStyle: "bg-pink-50 text-pink-600",
  },
  {
    id: "nagad",
    name: "Nagad",
    description: "Mobile financial service",
    icon: Smartphone,
    iconStyle: "bg-orange-50 text-orange-600",
  },
  {
    id: "card",
    name: "Debit / Credit Card",
    description: "Visa, Mastercard and supported cards",
    icon: CreditCard,
    iconStyle: "bg-blue-50 text-blue-600",
  },
];

const formatMoney = (value) =>
  `৳${Number(value).toLocaleString("en-BD")}`;

const toMinutes = (value) => {
  const time = String(value || "").trim().toUpperCase();

  const match24 = time.match(
    /^([01]\d|2[0-3]):([0-5]\d)$/
  );

  if (match24) {
    return Number(match24[1]) * 60 + Number(match24[2]);
  }

  const match12 = time.match(
    /^(\d{1,2}):([0-5]\d)\s*(AM|PM)$/
  );

  if (!match12) return -1;

  const hour = Number(match12[1]);
  const minute = Number(match12[2]);

  if (hour < 1 || hour > 12) return -1;

  return (
    (hour % 12) * 60 +
    minute +
    (match12[3] === "PM" ? 720 : 0)
  );
};

const toTime = (minutes) => {
  if (minutes < 0 || minutes >= 1440) return "";

  return `${String(Math.floor(minutes / 60)).padStart(
    2,
    "0"
  )}:${String(minutes % 60).padStart(2, "0")}`;
};

const displayTime = (minutes) => {
  if (minutes < 0 || minutes >= 1440) return "";

  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;

  return `${String(hour % 12 || 12).padStart(
    2,
    "0"
  )}:${String(minute).padStart(2, "0")} ${
    hour >= 12 ? "PM" : "AM"
  }`;
};

const isValidDate = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

  const parsed = new Date(`${date}T00:00:00Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
};

const formatDate = (date) => {
  if (!isValidDate(date)) return "Invalid date";

  return new Date(`${date}T00:00:00Z`).toLocaleDateString(
    "en-GB",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  );
};

const getDhakaNow = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type) =>
    parts.find((part) => part.type === type)?.value;

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
};

const getBookingList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.bookings)) return data.bookings;
  if (Array.isArray(data?.data)) return data.data;

  throw new Error("Unexpected availability response.");
};

const getTurf = (data) => {
  const turf = data?.turf ?? data?.data ?? data?.result ?? data;

  if (!turf || Array.isArray(turf) || typeof turf !== "object") {
    throw new Error("Turf information is unavailable.");
  }

  return turf;
};

const fetchJSON = async (url, options = {}) => {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message || data?.error || "Request failed."
    );
    error.status = response.status;
    throw error;
  }

  if (!data) throw new Error("Invalid server response.");

  return data;
};

const hasConflict = (bookings, start, end) =>
  bookings.some((booking) => {
    const status = String(booking?.status || "").toLowerCase();

    if (!["pending", "confirmed"].includes(status)) return false;

    const bookedStart = toMinutes(
      booking.startTime || booking.start
    );
    const bookedEnd = toMinutes(
      booking.endTime || booking.end
    );

    if (bookedStart < 0 || bookedEnd <= bookedStart) {
      throw new Error("Invalid booking time in availability data.");
    }

    return start < bookedEnd && end > bookedStart;
  });

const Payment = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [params] = useSearchParams();
  const { currentUser, loading: authLoading } = useAuth();
  const reduceMotion = useReducedMotion();

  const date = params.get("date")?.trim() || "";
  const slot = params.get("slot")?.trim() || "";

  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [slotConflict, setSlotConflict] = useState(false);
  const [method, setMethod] = useState("bkash");
  const submitting = useRef(false);

  const start = toMinutes(slot);
  const end = start + 60;
  const validSlot = start >= 0 && end < 1440;
  const validSelection = isValidDate(date) && validSlot;

  const turfId = String(
    turf?._id || turf?.id || turf?.turfId || id || ""
  );

  const turfName = turf?.name || "Turf";
  const turfLocation =
    turf?.location || turf?.area || "Location unavailable";

  const turfImage =
    typeof turf?.image === "string" && turf.image.trim()
      ? turf.image
      : FALLBACK_IMAGE;

  const price = Number(turf?.price);
  const validPrice =
    turf?.price != null &&
    turf?.price !== "" &&
    Number.isFinite(price) &&
    price >= 0;

  const total = validPrice ? price + SERVICE_FEE : 0;

  const bookingUrl = `/booking/${encodeURIComponent(turfId || id || "")}?${new URLSearchParams(
    { date, slot }
  )}`;

  const chooseSlotUrl = `/booking/${encodeURIComponent(
    turfId || id || ""
  )}?${new URLSearchParams({ date })}`;

  useEffect(() => {
    const controller = new AbortController();

    const loadTurf = async () => {
      setLoading(true);
      setLoadError("");
      setTurf(null);

      try {
        if (!id) throw new Error("Invalid turf ID.");

        const data = await fetchJSON(
          `${API_URL}/turfs/${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );

        setTurf(getTurf(data));
      } catch (err) {
        if (err.name !== "AbortError") {
          setLoadError(err.message || "Unable to load turf.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadTurf();

    return () => controller.abort();
  }, [id, retry]);

  const handlePayment = async () => {
    if (submitting.current) return;

    setPaymentError("");
    setSlotConflict(false);

    if (!currentUser?.email) {
      setPaymentError("Please log in before continuing.");
      return;
    }

    if (!turf || !validSelection || !validPrice) {
      setPaymentError("Invalid booking details. Please select again.");
      return;
    }

    const now = getDhakaNow();

    if (
      date < now.date ||
      (date === now.date && start <= now.minutes)
    ) {
      setPaymentError("This time slot has already passed.");
      setSlotConflict(true);
      return;
    }

    submitting.current = true;
    setPaying(true);

    try {
      const query = new URLSearchParams({
        turfId,
        date,
      });

      const availability = await fetchJSON(
        `${API_URL}/bookings/availability?${query}`
      );

      if (hasConflict(getBookingList(availability), start, end)) {
        setSlotConflict(true);
        throw new Error("This slot is no longer available.");
      }

      // Demo only: no real payment is collected or verified.
      const data = await fetchJSON(`${API_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turfId,
          turfName,
          turfLocation,
          turfImage,
          userEmail: currentUser.email.trim().toLowerCase(),
          userName:
            currentUser.displayName || currentUser.name || "",
          date,
          startTime: toTime(start),
          endTime: toTime(end),
          price,
          paymentMethod: method,
          paymentStatus: "pending",
          status: "pending",
        }),
      });

      const booking = data.booking || data.data || data.result || data;
      const bookingId =
        booking?._id || booking?.id || booking?.bookingId;

      if (!bookingId) {
        throw new Error(
          "Booking response is incomplete. Check your bookings before retrying."
        );
      }

      const successParams = new URLSearchParams({
        date,
        slot: `${displayTime(start)} - ${displayTime(end)}`,
        method,
        bookingId: String(bookingId),
        amount: String(total),
        paymentStatus: "pending",
      });

      navigate(
        `/booking-success/${encodeURIComponent(turfId)}?${successParams}`,
        { replace: true }
      );
    } catch (err) {
      if (err.status === 409) {
        setSlotConflict(true);
        setPaymentError("This slot was just booked. Choose another slot.");
      } else {
        setPaymentError(err.message || "Unable to create booking.");
      }
    } finally {
      submitting.current = false;
      setPaying(false);
    }
  };

  if (loading || authLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="text-center" role="status">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-100 bg-white shadow-sm">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
          </div>
          <h1 className="mt-5 text-xl font-semibold text-slate-900">
            Preparing checkout
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Loading your booking information...
          </p>
        </div>
      </main>
    );
  }

  if (loadError || !turf || !validSelection || !validPrice) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Checkout unavailable
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {loadError ||
              "Booking details or turf pricing are invalid. Please select your booking again."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {loadError && (
              <button
                type="button"
                onClick={() => setRetry((value) => value + 1)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold"
              >
                <RefreshCw size={16} /> Retry
              </button>
            )}
            <Link
              to="/turfs"
              className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Explore turfs
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to={bookingUrl}
            className="group inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-700"
          >
            <ArrowLeft
              size={17}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to booking
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <ScrollReveal as="header" className="mb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <ShieldCheck size={15} />
            Khelaro checkout
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Complete your booking
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Review your turf reservation and select a payment method.
          </p>
        </ScrollReveal>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_400px]">
          <ScrollReveal delay={0.06} className="space-y-5">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <CreditCard size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    Payment method
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Choose your preferred method.
                  </p>
                </div>
              </div>

              <fieldset disabled={paying} className="mt-6 space-y-3">
                <legend className="sr-only">Payment method</legend>

                {paymentMethods.map((item) => {
                  const Icon = item.icon;
                  const selected = method === item.id;

                  return (
                    <label
                      key={item.id}
                      className={`relative flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors duration-200 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:ring-offset-2 sm:gap-4 ${
                        selected
                          ? "border-emerald-500 bg-emerald-50/60"
                          : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50"
                      } ${paying ? "cursor-not-allowed opacity-70" : ""}`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={item.id}
                        checked={selected}
                        onChange={() => {
                          setMethod(item.id);
                          setPaymentError("");
                          setSlotConflict(false);
                        }}
                        className="sr-only"
                      />

                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.iconStyle}`}
                      >
                        <Icon size={22} />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-900 sm:text-base">
                          {item.name}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500 sm:text-sm">
                          {item.description}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        <AnimatePresence>
                          {selected && (
                            <motion.span
                              initial={
                                reduceMotion
                                  ? false
                                  : { scale: 0.6, opacity: 0 }
                              }
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{
                                duration: reduceMotion ? 0 : 0.18,
                              }}
                            >
                              <Check size={14} strokeWidth={3} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={method}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: -20 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reduceMotion
                      ? undefined
                      : { opacity: 0, y: 20 }
                  }
                  transition={{
                    duration: reduceMotion ? 0 : 0.18,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <LockKeyhole size={19} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold">
                        {paymentMethods.find((item) => item.id === method)?.name} checkout
                      </h2>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        Demo mode: your booking will be created as
                        pending. No money will be charged.
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </section>

            {paymentError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800"
              >
                <AlertCircle size={20} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">
                    Booking could not be completed
                  </p>
                  <p className="mt-1 text-sm leading-6">
                    {paymentError}
                  </p>
                  {slotConflict && (
                    <Link
                      to={chooseSlotUrl}
                      className="mt-2 inline-flex items-center gap-2 text-sm font-semibold underline"
                    >
                      Choose another slot <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </motion.div>
            )}

            <div className="flex items-start gap-3 px-1 text-sm text-slate-500">
              <ShieldCheck size={19} className="shrink-0 text-emerald-600" />
              <p className="leading-6">
                Never share your wallet PIN, OTP or card CVV with
                anyone. Real payments must be completed through
                a verified payment gateway.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal as="aside" delay={0.12} className="min-w-0">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
              <div className="flex items-center gap-2">
                <ReceiptText size={20} className="text-emerald-600" />
                <h2 className="text-lg font-semibold tracking-tight">
                  Booking summary
                </h2>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src={turfImage}
                  alt={turfName}
                  className="aspect-[16/9] w-full object-cover"
                  onError={(event) => {
                    if (!event.currentTarget.src.endsWith(FALLBACK_IMAGE)) {
                      event.currentTarget.src = FALLBACK_IMAGE;
                    }
                  }}
                />
              </div>

              <h3 className="mt-4 text-xl font-bold tracking-tight">
                {turfName}
              </h3>
              <p className="mt-1.5 flex items-start gap-2 text-sm leading-5 text-slate-500">
                <MapPin size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                <span>{turfLocation}</span>
              </p>

              <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <CalendarDays size={18} className="shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-xs text-slate-500">Booking date</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {formatDate(date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock3 size={18} className="shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-xs text-slate-500">Time slot · 1 hour</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {displayTime(start)} – {displayTime(end)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-200 pt-5 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Turf booking</span>
                  <span className="font-medium">{formatMoney(price)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Service fee</span>
                  <span className="font-medium">{formatMoney(SERVICE_FEE)}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-slate-300 pt-5">
                <span className="font-semibold">Total amount</span>
                <span className="text-2xl font-bold tracking-tight text-emerald-700">
                  {formatMoney(total)}
                </span>
              </div>

              {currentUser?.email ? (
                <button
                  type="button"
                  disabled={paying}
                  onClick={handlePayment}
                  className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paying ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Creating booking...
                    </>
                  ) : (
                    <>
                      Create demo booking
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              ) : (
                <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  Please log in to continue with your booking.
                </p>
              )}

              <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                Demo checkout · No payment collected
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </main>
  );
};

export default Payment;