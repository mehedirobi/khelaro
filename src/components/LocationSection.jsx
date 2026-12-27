import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import {
  ArrowRight,
  Compass,
  LocateFixed,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import "leaflet/dist/leaflet.css";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://khelaro-server.vercel.app"
).replace(/\/+$/, "");

const DHAKA_CENTER = [23.79, 90.39];

const AREA_COORDINATES = {
  Mirpur: [23.8223, 90.3654],
  Uttara: [23.8759, 90.3795],
  Mohammadpur: [23.7658, 90.3584],
  Dhanmondi: [23.7465, 90.376],
  Badda: [23.7808, 90.4266],
  Bashundhara: [23.815, 90.425],
  Banani: [23.7937, 90.4066],
  Gulshan: [23.7925, 90.4078],
  "Khilgaon": [23.7535, 90.431],
  "Tejgaon": [23.763, 90.389],
  "Motijheel": [23.733, 90.417],
  "Jatrabari": [23.71, 90.434],
};

const normalize = (value) =>
  String(value ?? "").trim().toLowerCase();

const getName = (turf) =>
  turf.name || turf.turfName || turf.title || "Turf ground";

function getAddress(turf) {
  const location = turf.location;

  return (
    turf.address ||
    (typeof location === "string"
      ? location
      : location?.address) ||
    turf.area ||
    location?.area ||
    "Dhaka"
  );
}

function getArea(turf) {
  const location = turf.location;

  const address = [
    turf.area,
    turf.address,
    typeof location === "string" ? location : "",
    location?.area,
    location?.address,
  ]
    .filter(Boolean)
    .join(" ");

  // Match known areas first, including when area is in the address.
  const knownArea = Object.keys(AREA_COORDINATES).find(
    (area) => normalize(address).includes(normalize(area))
  );

  return (
    knownArea ||
    turf.area ||
    location?.area ||
    "Other areas"
  );
}

function getCoordinates(turf) {
  const location = turf.location;

  const coordinates =
    turf.coordinates ||
    turf.geo?.coordinates ||
    location?.coordinates;

  let lat;
  let lng;

  if (Array.isArray(coordinates) && coordinates.length >= 2) {
    // GeoJSON: [longitude, latitude]
    [lng, lat] = coordinates;
  } else {
    lat =
      turf.latitude ??
      turf.lat ??
      location?.latitude ??
      location?.lat;

    lng =
      turf.longitude ??
      turf.lng ??
      location?.longitude ??
      location?.lng;
  }

  if (
    lat == null ||
    lng == null ||
    String(lat).trim() === "" ||
    String(lng).trim() === ""
  ) {
    return null;
  }

  lat = Number(lat);
  lng = Number(lng);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return null;
  }

  return [lat, lng];
}

// --------------------------------------------------
// Marker icons
// --------------------------------------------------

function createMarkerIcon(active = false) {
  const background = active
    ? "bg-indigo-600"
    : "bg-slate-900";

  const border = active
    ? "border-indigo-200"
    : "border-white";

  return L.divIcon({
    className: "!border-0 !bg-transparent",
    iconSize: [42, 48],
    iconAnchor: [21, 46],
    popupAnchor: [0, -42],

    html: `
      <div class="relative flex h-[48px] w-[42px] items-start justify-center">
        <div class="absolute bottom-[5px] h-4 w-4 rotate-45 rounded-sm ${background}"></div>

        <div class="relative flex h-10 w-10 items-center justify-center rounded-full border-[3px] ${border} ${background} shadow-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M4 5h16v14H4z"/>
            <path d="M12 5v14"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </div>
      </div>
    `,
  });
}

const defaultIcon = createMarkerIcon();
const activeIcon = createMarkerIcon(true);

// --------------------------------------------------
// Prevent overlapping markers
// --------------------------------------------------

function separateOverlappingMarkers(points) {
  const groups = new Map();

  points.forEach((point) => {
    if (!point.position) return;

    const key = point.position
      .map((value) => value.toFixed(5))
      .join(",");

    if (!groups.has(key)) groups.set(key, []);

    groups.get(key).push(point);
  });

  const positions = new Map();

  groups.forEach((group) => {
    if (group.length === 1) {
      positions.set(group[0].id, group[0].position);
      return;
    }

    const [lat, lng] = group[0].position;

    // Small visual offsets for identical coordinates.
    // These are display positions, not actual turf coordinates.
    const radius = 0.00065;

    group.forEach((point, index) => {
      const angle = (2 * Math.PI * index) / group.length;

      const ring = Math.floor(index / 8) + 1;
      const ringCount = Math.min(
        8,
        group.length - (ring - 1) * 8
      );

      const ringAngle =
        (2 * Math.PI * (index % 8)) / ringCount;

      const offsetAngle =
        group.length <= 8 ? angle : ringAngle;

      positions.set(point.id, [
        lat + radius * ring * Math.sin(offsetAngle),
        lng + radius * ring * Math.cos(offsetAngle),
      ]);
    });
  });

  return points.map((point) => ({
    ...point,
    displayPosition: positions.get(point.id) || null,
    overlapping:
      point.position &&
      positions.has(point.id) &&
      groups.get(
        point.position.map((v) => v.toFixed(5)).join(",")
      )?.length > 1,
  }));
}

// --------------------------------------------------
// Map controller
// --------------------------------------------------

function MapController({ points, selectedId, resetKey }) {
  const map = useMap();

  useEffect(() => {
    const positions = points
      .map((point) => point.displayPosition)
      .filter(Boolean);

    map.stop();

    if (positions.length === 0) {
      map.flyTo(DHAKA_CENTER, 11, { duration: 0.6 });
    } else if (positions.length === 1) {
      map.flyTo(positions[0], 14, { duration: 0.6 });
    } else {
      map.flyToBounds(L.latLngBounds(positions), {
        padding: [55, 55],
        maxZoom: 14,
        duration: 0.6,
      });
    }
  }, [map, points, resetKey]);

  useEffect(() => {
    if (!selectedId) return;

    const point = points.find(
      (item) => item.id === selectedId
    );

    if (!point?.displayPosition) return;

    map.stop();
    map.flyTo(
      point.displayPosition,
      Math.max(map.getZoom(), 16),
      { duration: 0.65 }
    );
  }, [map, selectedId, points]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(map.getContainer());

    return () => observer.disconnect();
  }, [map]);

  return null;
}

// --------------------------------------------------
// Leaflet styles using Tailwind
// --------------------------------------------------

const mapStyles = [
  "[&_.leaflet-control-zoom]:!overflow-hidden",
  "[&_.leaflet-control-zoom]:!rounded-xl",
  "[&_.leaflet-control-zoom]:!border-0",
  "[&_.leaflet-control-zoom]:!shadow-lg",
  "[&_.leaflet-control-zoom_a]:!flex",
  "[&_.leaflet-control-zoom_a]:!h-10",
  "[&_.leaflet-control-zoom_a]:!w-10",
  "[&_.leaflet-control-zoom_a]:!items-center",
  "[&_.leaflet-control-zoom_a]:!justify-center",
  "[&_.leaflet-popup-content-wrapper]:!rounded-2xl",
  "[&_.leaflet-popup-content-wrapper]:!shadow-xl",
  "[&_.leaflet-popup-content]:!m-4",
  "[&_.leaflet-control-attribution]:!text-[10px]",
].join(" ");

// --------------------------------------------------
// Main component
// --------------------------------------------------

export default function LocationSection() {
  const [turfs, setTurfs] = useState([]);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("All areas");
  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchTurfs() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/turfs`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        const list = Array.isArray(data)
          ? data
          : data?.turfs ?? data?.data ?? data?.results;

        if (!Array.isArray(list)) {
          throw new Error("Invalid turf response");
        }

        if (!controller.signal.aborted) {
          setTurfs(list);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError("Unable to load turf locations.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchTurfs();

    return () => controller.abort();
  }, [retry]);

  // Normalize API data once.
  const normalizedTurfs = useMemo(() => {
    return turfs
      .map((turf) => {
        const id = turf._id || turf.id;

        if (!id) return null;

        const turfArea = getArea(turf);
        const exact = getCoordinates(turf);
        const fallback = AREA_COORDINATES[turfArea];

        return {
          id: String(id),
          name: getName(turf),
          address: getAddress(turf),
          area: turfArea,
          position: exact || fallback || null,
          approximate: !exact && Boolean(fallback),
        };
      })
      .filter(Boolean);
  }, [turfs]);

  // Dynamic area options.
  const areas = useMemo(() => {
    return [
      "All areas",
      ...Array.from(
        new Set(normalizedTurfs.map((turf) => turf.area))
      ).sort((a, b) => a.localeCompare(b)),
    ];
  }, [normalizedTurfs]);

  // Search and area filtering.
  const filteredTurfs = useMemo(() => {
    const query = normalize(search);

    return normalizedTurfs.filter((turf) => {
      const matchesArea =
        area === "All areas" || turf.area === area;

      const searchableText = normalize(
        `${turf.name} ${turf.area} ${turf.address}`
      );

      return (
        matchesArea &&
        (!query || searchableText.includes(query))
      );
    });
  }, [normalizedTurfs, search, area]);

  const mapPoints = useMemo(
    () => separateOverlappingMarkers(filteredTurfs),
    [filteredTurfs]
  );

  const mappedCount = mapPoints.filter(
    (point) => point.displayPosition
  ).length;

  const hasFilters = search.trim() !== "" || area !== "All areas";

  const listingUrl =
    area === "All areas"
      ? "/turfs"
      : `/turfs?area=${encodeURIComponent(area)}`;

  function resetFilters() {
    setSearch("");
    setArea("All areas");
    setSelectedId(null);
    setResetKey((value) => value + 1);
  }

  function selectArea(value) {
    setArea(value);
    setSelectedId(null);
  }

  function selectTurf(id) {
    setSelectedId(id);
  }

  return (
    <section className="bg-slate-50 px-4 py-16 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
              <Compass size={15} aria-hidden="true" />
              Explore locations
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              Discover turfs near you
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              Search by turf name or area, explore the map,
              and find your next playing ground.
            </p>
          </div>

          <Link
            to={listingUrl}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:border-indigo-200 hover:text-indigo-700"
          >
            Browse all turfs
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Discovery panel */}
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          {/* Search and filter */}
          <div className="border-b border-slate-100 p-4 sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  aria-label="Search turfs"
                  placeholder="Search turf, area or address..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSelectedId(null);
                  }}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              <div className="relative md:w-56">
                <SlidersHorizontal
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <select
                  aria-label="Filter by area"
                  value={area}
                  onChange={(event) =>
                    selectArea(event.target.value)
                  }
                  className="h-12 w-full cursor-pointer rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm font-medium text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                >
                  {areas.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                >
                  <X size={16} />
                  Reset
                </button>
              )}
            </div>

            {/* Quick area filters */}
            <div className="mt-4 flex flex-wrap gap-2">
              {areas.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={area === item}
                  onClick={() => selectArea(item)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    area === item
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar and map */}
          <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
            {/* Turf list */}
            <aside className="flex min-h-0 flex-col border-b border-slate-200 lg:border-r lg:border-b-0">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Turf locations
                  </h3>

                  <p
                    aria-live="polite"
                    className="mt-1 text-xs text-slate-500"
                  >
                    {loading
                      ? "Loading locations..."
                      : `${filteredTurfs.length} results found`}
                  </p>
                </div>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <MapPin size={20} />
                </span>
              </div>

              <div className="max-h-[300px] space-y-2 overflow-y-auto p-3 lg:max-h-[490px]">
                {loading ? (
                  Array.from({ length: 4 }, (_, index) => (
                    <div
                      key={index}
                      className="h-24 animate-pulse rounded-2xl bg-slate-100"
                    />
                  ))
                ) : error ? (
                  <div className="p-4 text-sm text-slate-600">
                    <p>{error}</p>

                    <button
                      type="button"
                      onClick={() => setRetry((value) => value + 1)}
                      className="mt-3 inline-flex items-center gap-2 font-semibold text-indigo-600"
                    >
                      <RefreshCw size={15} />
                      Retry
                    </button>
                  </div>
                ) : filteredTurfs.length === 0 ? (
                  <div className="px-3 py-8 text-center">
                    <Search
                      size={24}
                      className="mx-auto text-slate-400"
                    />

                    <p className="mt-3 text-sm font-semibold text-slate-800">
                      No turfs found
                    </p>

                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-2 text-sm font-medium text-indigo-600"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  filteredTurfs.map((turf) => {
                    const active = selectedId === turf.id;

                    return (
                      <div
                        key={turf.id}
                        className={`rounded-2xl border transition-colors duration-200 ${
                          active
                            ? "border-indigo-300 bg-indigo-50"
                            : "border-transparent bg-white hover:border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!turf.position}
                          aria-pressed={active}
                          onClick={() => selectTurf(turf.id)}
                          className="flex w-full items-start gap-3 rounded-2xl p-3 text-left focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:cursor-default"
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              active
                                ? "bg-indigo-600 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <MapPin size={17} />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-slate-900">
                              {turf.name}
                            </span>

                            <span className="mt-1 block text-xs leading-5 text-slate-500">
                              {turf.address}
                            </span>

                            {!turf.position && (
                              <span className="mt-1 block text-xs text-slate-500">
                                Map location unavailable
                              </span>
                            )}
                          </span>
                        </button>

                        <div className="flex items-center justify-between px-3 pb-3">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                            {turf.area}
                          </span>

                          <Link
                            to={`/turfs/${encodeURIComponent(turf.id)}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            Details
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Interactive map */}
            <div className={`relative isolate ${mapStyles}`}>
              <MapContainer
                center={DHAKA_CENTER}
                zoom={11}
                scrollWheelZoom={false}
                className="h-[420px] w-full sm:h-[500px] lg:h-[560px]"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapController
                  points={mapPoints}
                  selectedId={selectedId}
                  resetKey={resetKey}
                />

                {mapPoints.map((turf) => {
                  if (!turf.displayPosition) return null;

                  const active = selectedId === turf.id;

                  return (
                    <Marker
                      key={turf.id}
                      position={turf.displayPosition}
                      icon={active ? activeIcon : defaultIcon}
                      zIndexOffset={active ? 1000 : 0}
                      title={turf.name}
                      eventHandlers={{
                        click: () => selectTurf(turf.id),
                      }}
                    >
                      <Popup>
                        <div className="min-w-[180px] max-w-[240px]">
                          <h4 className="text-base font-bold text-slate-900">
                            {turf.name}
                          </h4>

                          <p className="mt-1 text-xs leading-5 text-slate-600">
                            {turf.address}
                          </p>

                          {(turf.approximate || turf.overlapping) && (
                            <p className="mt-2 text-xs text-amber-700">
                              {turf.approximate
                                ? "Approximate area location"
                                : "Marker offset to avoid overlap"}
                            </p>
                          )}

                          <Link
                            to={`/turfs/${encodeURIComponent(turf.id)}`}
                            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600"
                          >
                            View turf
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>

              {/* Map status */}
              <div className="pointer-events-none absolute left-4 top-4 z-[500]">
                <div
                  role="status"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-md backdrop-blur"
                >
                  {loading ? (
                    <RefreshCw
                      size={15}
                      className="animate-spin text-indigo-600"
                    />
                  ) : (
                    <Navigation
                      size={15}
                      className="text-indigo-600"
                    />
                  )}

                  {loading
                    ? "Loading map..."
                    : `${mappedCount} mapped turfs`}
                </div>
              </div>

              {/* Reset map view */}
              <button
                type="button"
                aria-label="Reset map view"
                title="Reset map view"
                onClick={() => {
                  setSelectedId(null);
                  setResetKey((value) => value + 1);
                }}
                className="absolute bottom-8 right-4 z-[500] flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-lg transition-colors hover:bg-indigo-50 hover:text-indigo-700"
              >
                <LocateFixed size={20} />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-slate-500">
          Some locations may be approximate until exact turf
          coordinates are provided.
        </p>
      </div>
    </section>
  );
}