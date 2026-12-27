import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Search,
  Trophy,
  X,
} from "lucide-react";

const SLIDE_DURATION = 7000;

const SLIDES = [
  {
    image:
      "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1920&q=85",
    eyebrow: "Sports venue discovery",
    title: "Find your turf.",
    accent: "Own the game.",
    description:
      "Discover sports venues across Dhaka and find the perfect place for your next match.",
    position: "center 55%",
  },
  {
    image:
      "https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=1920&q=85",
    eyebrow: "Match day experience",
    title: "Bring your team.",
    accent: "Find your venue.",
    description:
      "Choose your preferred location, sport and date to explore venues for your team.",
    position: "center 50%",
  },
  {
    image:
      "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1920&q=85",
    eyebrow: "Sports across Dhaka",
    title: "Your next game",
    accent: "starts here.",
    description:
      "Explore football, cricket and badminton venues with Khelaro.",
    position: "center 50%",
  },
];

const LOCATIONS = [
  "Mirpur",
  "Uttara",
  "Mohammadpur",
  "Dhanmondi",
  "Badda",
  "Bashundhara",
];

const SPORTS = ["Football", "Cricket", "Badminton"];

const getLocalDate = () => {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )}`;
};

const fieldClass =
  "group flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-3 transition-[background-color,border-color,box-shadow] duration-200 hover:border-green-700/30 focus-within:border-green-700 focus-within:bg-white focus-within:ring-3 focus-within:ring-green-700/10";

const iconClass =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-800";

const labelClass =
  "mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";

const inputClass =
  "block w-full min-w-0 border-0 bg-transparent p-0 text-sm font-semibold text-slate-900 outline-none";

const controlButtonClass =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-[background-color,transform] duration-200 hover:bg-white/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none";

function SelectField({
  id,
  label,
  icon: Icon,
  value,
  onChange,
  options,
  placeholder,
}) {
  return (
    <div className={fieldClass}>
      <span className={iconClass} aria-hidden="true">
        <Icon size={21} strokeWidth={1.8} />
      </span>

      <div className="min-w-0 flex-1">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>

        <div className="relative">
          <select
            id={id}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={`${inputClass} cursor-pointer appearance-none pr-5`}
          >
            <option value="">{placeholder}</option>

            {options.map((option) => (
              <option key={option} value={option.toLowerCase()}>
                {option}
              </option>
            ))}
          </select>

          <ChevronDown
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-slate-500"
          />
        </div>
      </div>
    </div>
  );
}

const Hero = () => {
  const navigate = useNavigate();

  const [slide, setSlide] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState([]);
  const [failedSlides, setFailedSlides] = useState([]);

  const [playing, setPlaying] = useState(() => {
    if (typeof window === "undefined") return false;

    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [sport, setSport] = useState("");
  const [error, setError] = useState("");

  const hasFilters = Boolean(location || date || sport);

  // Never display an image before it has loaded successfully.
  const activeSlide = loadedSlides.includes(slide)
    ? slide
    : (loadedSlides[0] ?? 0);

  const current = SLIDES[activeSlide];

  const markLoaded = (index) => {
    setLoadedSlides((previous) =>
      previous.includes(index)
        ? previous
        : [...previous, index].sort((a, b) => a - b)
    );
  };

  const markFailed = (index) => {
    setFailedSlides((previous) =>
      previous.includes(index) ? previous : [...previous, index]
    );
  };

  const moveSlide = (direction) => {
    if (loadedSlides.length < 2) return;

    setSlide((previous) => {
      const currentIndex = loadedSlides.indexOf(previous);
      const index = currentIndex < 0 ? 0 : currentIndex;

      const nextIndex =
        (index + direction + loadedSlides.length) % loadedSlides.length;

      return loadedSlides[nextIndex];
    });
  };

  useEffect(() => {
    if (!playing || loadedSlides.length < 2) return;

    const timer = window.setTimeout(() => {
      setSlide((previous) => {
        const index = loadedSlides.indexOf(previous);
        return loadedSlides[(index + 1) % loadedSlides.length];
      });
    }, SLIDE_DURATION);

    return () => window.clearTimeout(timer);
  }, [playing, slide, loadedSlides]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleChange = () => {
      if (media.matches) setPlaying(false);
    };

    media.addEventListener("change", handleChange);

    return () => media.removeEventListener("change", handleChange);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    setError("");

    if (date && date < getLocalDate()) {
      setError("Please select today or a future date.");
      return;
    }

    const params = new URLSearchParams();

    if (location) params.set("area", location);
    if (sport) params.set("sport", sport);
    if (date) params.set("date", date);

    const query = params.toString();

    navigate(query ? `/turfs?${query}` : "/turfs");
  };

  const clearFilters = () => {
    setLocation("");
    setDate("");
    setSport("");
    setError("");
  };

  return (
    <section
      aria-label="Discover sports venues"
      className="relative isolate overflow-hidden bg-slate-950"
    >
      {/* Background carousel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {SLIDES.map((item, index) =>
          failedSlides.includes(index) ? null : (
            <div
              key={item.image}
              className={`absolute inset-0 overflow-hidden transition-opacity duration-[1200ms] ease-in-out motion-reduce:transition-none ${
                activeSlide === index && loadedSlides.includes(index)
                  ? "opacity-100"
                  : "opacity-0"
              }`}
            >
              <img
                src={item.image}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority={index === 0 ? "high" : "low"}
                onLoad={() => markLoaded(index)}
                onError={() => markFailed(index)}
                style={{ objectPosition: item.position }}
                className={`h-full w-full object-cover transition-transform duration-[8000ms] ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                  activeSlide === index ? "scale-[1.06]" : "scale-100"
                }`}
              />
            </div>
          )
        )}

        {/* Contrast overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/65 to-slate-950/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-slate-950/20" />
        <div className="absolute inset-0 bg-slate-950/10" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-12 lg:pt-28">
        {/* Hero content */}
        <div className="relative max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            {current.eyebrow}
          </div>

          <h1 className="text-[clamp(2.8rem,6.3vw,5.7rem)] font-extrabold leading-[1.03] tracking-[-0.045em] text-white">
            {current.title}
            <span className="mt-1 block text-green-400">
              {current.accent}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-slate-200 sm:text-lg sm:leading-8">
            {current.description}
          </p>

          <Link
            to="/turfs"
            className="group mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Explore all turfs
            <ArrowUpRight
              size={17}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        </div>

        {/* Carousel controls */}
        {loadedSlides.length > 1 && (
          <div
            role="group"
            aria-label="Carousel controls"
            className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4"
          >
            <span className="text-sm font-bold tabular-nums text-white">
              {String(loadedSlides.indexOf(activeSlide) + 1).padStart(2, "0")}
            </span>

            <div className="flex items-center gap-2">
              {loadedSlides.map((index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Show slide ${loadedSlides.indexOf(index) + 1}`}
                  aria-current={activeSlide === index ? "true" : undefined}
                  onClick={() => setSlide(index)}
                  className="flex h-9 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span
                    className={`relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none ${
                      activeSlide === index
                        ? "w-12 bg-white/30"
                        : "w-4 bg-white/50 hover:bg-white"
                    }`}
                  >
                    {activeSlide === index && (
                      <span
                        key={`${index}-${playing}`}
                        className="hero-progress absolute inset-0 origin-left rounded-full bg-green-400"
                        style={{
                          animationDuration: `${SLIDE_DURATION}ms`,
                          animationPlayState: playing ? "running" : "paused",
                        }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>

            <span className="text-xs font-semibold tabular-nums text-white/70">
              {String(loadedSlides.length).padStart(2, "0")}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => moveSlide(-1)}
                className={controlButtonClass}
              >
                <ChevronLeft size={19} />
              </button>

              <button
                type="button"
                aria-label="Next slide"
                onClick={() => moveSlide(1)}
                className={controlButtonClass}
              >
                <ChevronRight size={19} />
              </button>

              <button
                type="button"
                aria-label={playing ? "Pause carousel" : "Play carousel"}
                onClick={() => setPlaying((value) => !value)}
                className={controlButtonClass}
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>
            </div>
          </div>
        )}

        {/* Search panel */}
        <form
          onSubmit={handleSearch}
          className="mt-9 rounded-[1.75rem] border border-white/80 bg-white p-4 shadow-[0_20px_60px_rgba(0,0,0,0.2)] sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Find your turf
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search by location, date and sport.
              </p>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-green-700"
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
            <SelectField
              id="hero-location"
              label="Location"
              icon={MapPin}
              value={location}
              onChange={setLocation}
              options={LOCATIONS}
              placeholder="All locations"
            />

            <div className={fieldClass}>
              <span className={iconClass} aria-hidden="true">
                <CalendarDays size={21} strokeWidth={1.8} />
              </span>

              <div className="min-w-0 flex-1">
                <label htmlFor="hero-date" className={labelClass}>
                  Booking date
                </label>

                <input
                  id="hero-date"
                  type="date"
                  value={date}
                  min={getLocalDate()}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setError("");
                  }}
                  className={inputClass}
                />
              </div>
            </div>

            <SelectField
              id="hero-sport"
              label="Sport"
              icon={Trophy}
              value={sport}
              onChange={setSport}
              options={SPORTS}
              placeholder="All sports"
            />

            <button
              type="submit"
              className="group flex min-h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#166534] px-7 text-sm font-bold text-white shadow-sm transition-[background-color,box-shadow,transform] duration-200 hover:bg-green-800 hover:shadow-md active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:col-span-2 lg:col-span-1 motion-reduce:transition-none"
            >
              <Search
                size={19}
                className="transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
              />
              Search turfs
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
        </form>
      </div>

      <style>{`
        @keyframes khelaro-progress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        .hero-progress {
          animation-name: khelaro-progress;
          animation-timing-function: linear;
          animation-fill-mode: both;
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-progress {
            animation: none;
            transform: scaleX(1);
          }
        }
      `}</style>
    </section>
  );
};

export default Hero;