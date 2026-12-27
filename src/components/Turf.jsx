import {
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  Map as MapIcon,
  List,
  MapPin,
  Trophy,
  Check,
  RotateCcw,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import TurfCard from "../components/TurfCard";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const ALL_LOCATIONS = "All locations";
const ALL_SPORTS = "All sports";
const SPORTS = [ALL_SPORTS, "Football", "Cricket", "Badminton"];
const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "rating", label: "Highest rated" },
  { value: "price-low", label: "Price: Low to high" },
  { value: "price-high", label: "Price: High to low" },
];

const normalize = (value) =>
  String(value ?? "").normalize("NFKC").trim().toLowerCase();

const getTurfId = (turf) => turf?._id || turf?.id || turf?.slug;

const getLocation = (turf) => {
  if (typeof turf?.area === "string" && turf.area.trim()) {
    return turf.area.trim();
  }

  const location = turf?.location;
  if (typeof location === "string") return location.split(",")[0].trim();

  return String(
    location?.area || location?.city || location?.name || ""
  ).trim();
};

const getSports = (turf) => {
  const value = turf?.sports || turf?.sport;
  const list = Array.isArray(value) ? value : String(value || "").split(/[,|]/);
  return [...new Set(list.map(normalize).filter(Boolean))];
};

const getRecords = (data) =>
  [
    data,
    data?.turfs,
    data?.data,
    data?.results,
    data?.items,
    data?.data?.turfs,
    data?.data?.items,
  ].find(Array.isArray) ?? null;

const getPrice = (value) => {
  if (value == null || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
};

const comparePrice = (a, b, direction) => {
  if (a.price == null) return b.price == null ? 0 : 1;
  if (b.price == null) return -1;
  return direction * (a.price - b.price);
};

// GeoJSON uses [longitude, latitude]. Named fields use latitude/longitude.
function getCoordinates(turf) {
  const geo = turf?.location?.coordinates ?? turf?.coordinates;
  const lat = turf?.latitude ?? turf?.lat ?? turf?.location?.lat ??
    turf?.location?.latitude ?? (Array.isArray(geo) ? geo[1] : null);
  const lng = turf?.longitude ?? turf?.lng ?? turf?.location?.lng ??
    turf?.location?.longitude ?? (Array.isArray(geo) ? geo[0] : null);

  if (lat == null || lng == null || String(lat).trim() === "" ||
      String(lng).trim() === "") return null;

  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;

  return [latitude, longitude];
}

function FilterOption({ active, label, count, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-emerald-700 motion-reduce:transition-none ${
        active
          ? "bg-emerald-50 font-semibold text-emerald-800"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
            active ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300"
          }`}
        >
          {active && <Check size={11} strokeWidth={3} />}
        </span>
        <span className="break-words">{label}</span>
      </span>
      <span className="shrink-0 text-xs tabular-nums text-slate-500">{count}</span>
    </button>
  );
}

function FilterSidebar({
  locations, locationCounts, sportCounts, total, location, sport,
  onLocation, onSport, onReset, hasFilters,
}) {
  return (
    <aside
      aria-label="Turf filters"
      className="rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <SlidersHorizontal size={19} className="text-emerald-700" />
          <h2 className="text-lg font-semibold tracking-tight text-slate-950">Filters</h2>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg px-2 py-1.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            Reset
          </button>
        )}
      </div>

      <div className="space-y-5 p-4">
        <fieldset className="min-w-0">
          <legend className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <MapPin size={17} className="text-emerald-700" /> Location
          </legend>
          <div className="space-y-1">
            {locations.map((item) => (
              <FilterOption
                key={item}
                label={item}
                active={location === item}
                count={locationCounts[normalize(item)] ?? 0}
                onClick={() => onLocation(item)}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0 border-t border-slate-100 pt-5">
          <legend className="sr-only">Sport</legend>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Trophy size={17} className="text-emerald-700" /> Sport
          </div>
          <div className="space-y-1">
            {SPORTS.map((item) => (
              <FilterOption
                key={item}
                label={item}
                active={sport === item}
                count={item === ALL_SPORTS ? total : sportCounts[normalize(item)] ?? 0}
                onClick={() => onSport(item)}
              />
            ))}
          </div>
        </fieldset>
      </div>
    </aside>
  );
}

function TurfSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <div className="aspect-[16/10] animate-pulse bg-slate-200 motion-reduce:animate-none" />
      <div className="space-y-4 p-5">
        <div className="h-6 w-3/4 rounded-lg bg-slate-200" />
        <div className="h-4 w-1/2 rounded-lg bg-slate-100" />
        <div className="h-11 rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove filter: ${label}`}
      className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
    >
      <span className="truncate">{label}</span>
      <X size={14} className="shrink-0" />
    </button>
  );
}

function StatusPanel({ error, onRetry, hasFilters, onReset }) {
  return (
    <div
      role={error ? "alert" : "status"}
      className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center sm:py-20"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        {error ? <AlertCircle size={26} /> : <Search size={26} />}
      </div>
      <h3 className="mt-5 text-xl font-semibold tracking-tight">
        {error ? "Unable to load turfs" : "No turfs found"}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {error || (hasFilters
          ? "Try another search or clear your filters."
          : "There are no listings available right now. Check back later.")}
      </p>
      {(error || hasFilters) && (
        <button
          type="button"
          onClick={error ? onRetry : onReset}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {error ? <RefreshCw size={16} /> : <RotateCcw size={16} />}
          {error ? "Try again" : "Clear filters"}
        </button>
      )}
    </div>
  );
}

function FitMap({ points }) {
  const map = useMap();

  useEffect(() => {
    if (points.length) {
      map.fitBounds(points, { padding: [35, 35], maxZoom: 14 });
    }
  }, [map, points]);

  return null;
}

function TurfMap({ items }) {
  const mapped = useMemo(
    () => items.filter((item) => item.coordinates),
    [items]
  );
  const points = useMemo(() => mapped.map((item) => item.coordinates), [mapped]);

  if (!mapped.length) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <MapPin className="mx-auto text-emerald-700" size={28} />
        <h3 className="mt-3 text-lg font-semibold">No map locations available</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          These listings do not have valid coordinates. Switch to List view to browse them.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <MapContainer
        center={points[0]}
        zoom={12}
        scrollWheelZoom={false}
        className="relative z-0 h-[min(65vh,600px)] min-h-[320px] w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitMap points={points} />
        {mapped.map((item, index) => (
          <CircleMarker
            key={item.id || index}
            center={item.coordinates}
            radius={10}
            pathOptions={{ color: "#047857", fillColor: "#10b981", fillOpacity: 0.9 }}
          >
            <Popup>
              <strong>{item.turf.name || item.turf.turfName || "Turf"}</strong>
              <div>{item.location}</div>
              {item.id && (
                <Link to={`/turfs/${encodeURIComponent(item.id)}`}>View details</Link>
              )}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <p className="px-4 py-3 text-sm text-slate-600">
        Showing {mapped.length} of {items.length} listings on the map.
      </p>
    </div>
  );
}

const Turf = () => {
  const [params, setParams] = useSearchParams();
  const [turfs, setTurfs] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recommended");
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState("list");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTurfs() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/turfs`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.message || `Request failed (${response.status}).`);
        const records = getRecords(data);
        if (!records) throw new Error("Invalid turf data received.");
        if (!controller.signal.aborted) setTurfs(records.filter(Boolean));
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message || "Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadTurfs();
    return () => controller.abort();
  }, [retry]);

  const prepared = useMemo(() => turfs.map((turf) => {
    const location = getLocation(turf);
    const sports = getSports(turf);
    const locationText = typeof turf.location === "string"
      ? turf.location
      : [turf.location?.area, turf.location?.city, turf.location?.name].join(" ");

    return {
      turf,
      id: getTurfId(turf),
      location,
      sports,
      coordinates: getCoordinates(turf),
      price: getPrice(turf.price),
      rating: Number(turf.rating) || 0,
      searchText: normalize([
        turf.name, turf.turfName, turf.description, location, locationText,
        ...sports,
        ...(Array.isArray(turf.features) ? turf.features : []),
        ...(Array.isArray(turf.amenities) ? turf.amenities : []),
      ].join(" ")),
    };
  }), [turfs]);

  const { locations, locationCounts, sportCounts } = useMemo(() => {
    const names = new Map();
    const locationCounts = { [normalize(ALL_LOCATIONS)]: prepared.length };
    const sportCounts = {};

    prepared.forEach(({ location, sports }) => {
      const key = normalize(location);
      if (key) {
        if (!names.has(key)) names.set(key, location);
        locationCounts[key] = (locationCounts[key] || 0) + 1;
      }
      sports.forEach((sport) => {
        sportCounts[sport] = (sportCounts[sport] || 0) + 1;
      });
    });

    return {
      locations: [ALL_LOCATIONS, ...Array.from(names.values()).sort((a, b) => a.localeCompare(b))],
      locationCounts,
      sportCounts,
    };
  }, [prepared]);

  const location = locations.find((item) => normalize(item) === normalize(params.get("location"))) || ALL_LOCATIONS;
  const sport = SPORTS.find((item) => normalize(item) === normalize(params.get("sport"))) || ALL_SPORTS;

  function updateFilter(key, value, defaultValue) {
    const next = new URLSearchParams(params);
    if (value === defaultValue) next.delete(key);
    else next.set(key, normalize(value));
    setParams(next, { replace: true });
  }

  function resetFilters() {
    setSearch("");
    setSort("recommended");
    const next = new URLSearchParams(params);
    next.delete("location");
    next.delete("sport");
    setParams(next, { replace: true });
  }

  const filtered = useMemo(() => {
    const query = normalize(deferredSearch);
    const result = prepared.filter((item) =>
      (!query || item.searchText.includes(query)) &&
      (location === ALL_LOCATIONS || normalize(item.location) === normalize(location)) &&
      (sport === ALL_SPORTS || item.sports.includes(normalize(sport)))
    );

    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);
    if (sort === "price-low") result.sort((a, b) => comparePrice(a, b, 1));
    if (sort === "price-high") result.sort((a, b) => comparePrice(a, b, -1));
    return result;
  }, [prepared, deferredSearch, location, sport, sort]);

  const activeCount = Number(location !== ALL_LOCATIONS) + Number(sport !== ALL_SPORTS);
  const hasFilters = Boolean(search.trim()) || activeCount > 0;
  const sidebarProps = {
    locations, locationCounts, sportCounts, total: prepared.length, location, sport,
    onLocation: (value) => updateFilter("location", value, ALL_LOCATIONS),
    onSport: (value) => updateFilter("sport", value, ALL_SPORTS),
    onReset: resetFilters, hasFilters,
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="border-b border-emerald-100 bg-[#f2f8f4]">
        <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-800">
              <MapPin size={15} /> Turf discovery
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Find your <span className="text-emerald-700">next turf.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
              Explore venues, compare facilities, and find a place for your next game.
            </p>
          </div>

          <div className="mt-6 flex max-w-3xl flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                aria-label="Search turfs"
                placeholder="Search turf, location or sport"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-13 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-base outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 motion-reduce:transition-none"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X size={17} />
                </button>
              )}
            </div>
            <button
              type="button"
              aria-expanded={showFilters}
              aria-controls="mobile-turf-filters"
              onClick={() => setShowFilters((value) => !value)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold lg:hidden"
            >
              <SlidersHorizontal size={18} /> Filters
              {activeCount > 0 && (
                <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-xs text-white">{activeCount}</span>
              )}
              <ChevronDown size={16} className={`transition-transform duration-300 motion-reduce:transition-none ${showFilters ? "rotate-180" : ""}`} />
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)] xl:gap-8">
          {/* Sticky wrapper + independently scrollable sidebar */}
          <div className="hidden min-h-0 lg:sticky lg:top-24 lg:block">
            <div className="max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain rounded-3xl [scrollbar-width:thin]">
              <FilterSidebar {...sidebarProps} />
            </div>
          </div>

          <div id="mobile-turf-filters" className={`${showFilters ? "block" : "hidden"} lg:hidden`}>
            <FilterSidebar {...sidebarProps} />
          </div>

          <section aria-labelledby="results-heading" className="min-w-0">
            <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 id="results-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Explore turfs
                </h2>
                <p className="mt-1 text-sm text-slate-600" aria-live="polite">
                  {loading ? "Loading listings..." : error ? "Listings unavailable" :
                    `${filtered.length} ${filtered.length === 1 ? "turf" : "turfs"} found`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <label htmlFor="turf-sort" className="sr-only">Sort turfs</label>
                  <select
                    id="turf-sort"
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="h-11 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm font-medium text-slate-700 focus-visible:outline-2 focus-visible:outline-emerald-700"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
                <div role="group" aria-label="Results view" className="inline-flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
                  {[
                    { value: "list", label: "List", icon: List },
                    { value: "map", label: "Map", icon: MapIcon },
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={view === value}
                      onClick={() => setView(value)}
                      className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors duration-300 motion-reduce:transition-none ${
                        view === value ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <Icon size={16} /> {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {hasFilters && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {search.trim() && <FilterChip label={search} onRemove={() => setSearch("")} />}
                {location !== ALL_LOCATIONS && (
                  <FilterChip label={location} onRemove={() => updateFilter("location", ALL_LOCATIONS, ALL_LOCATIONS)} />
                )}
                {sport !== ALL_SPORTS && (
                  <FilterChip label={sport} onRemove={() => updateFilter("sport", ALL_SPORTS, ALL_SPORTS)} />
                )}
                <button type="button" onClick={resetFilters} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200">
                  Clear all
                </button>
              </div>
            )}

            {loading ? (
              <div aria-label="Loading turfs" aria-busy="true" className="grid grid-cols-1 gap-5 sm:grid-cols-2 min-[1500px]:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => <TurfSkeleton key={index} />)}
              </div>
            ) : error || filtered.length === 0 ? (
              <StatusPanel error={error} onRetry={() => setRetry((value) => value + 1)} hasFilters={hasFilters} onReset={resetFilters} />
            ) : view === "map" ? (
              <TurfMap items={filtered} />
            ) : (
              <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:gap-6 min-[1500px]:grid-cols-3">
                {filtered.map((item, index) => (
                  <TurfCard key={item.id || `${item.turf.name}-${index}`} turf={item.turf} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};

export default Turf;