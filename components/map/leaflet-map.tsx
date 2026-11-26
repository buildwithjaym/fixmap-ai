
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  useMap,
} from "react-leaflet";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Layers,
  LocateFixed,
  AlertCircle,
  Navigation,
  X,
  ArrowUpRight,
  CalendarDays,
  Crosshair,
  ChevronDown,
} from "lucide-react";
import type { MapReport } from "@/app/map/page";

type MapStyle = "street" | "satellite";

const DEFAULT_CENTER: [number, number] = [12.8797, 121.774];

const categoryLabels: Record<string, string> = {
  road_damage: "Road damage",
  broken_streetlight: "Broken streetlight",
  flooding_drainage: "Flooding and drainage",
  damaged_sidewalk: "Damaged sidewalk",
  damaged_public_facility: "Public facility",
  other: "Other",
};

const statusColors: Record<string, string> = {
  submitted: "#D6A817",
  under_review: "#3B82F6",
  verified: "#8B5CF6",
  in_progress: "#EA8733",
  resolved: "#26945C",
  rejected: "#DC5555",
};

const statusLabels: Record<string, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  verified: "Verified",
  in_progress: "In progress",
  resolved: "Resolved",
  rejected: "Rejected",
};

const categoryOptions = [
  { value: "all", label: "All categories" },
  ...Object.entries(categoryLabels).map(([value, label]) => ({
    value,
    label,
  })),
];

const statusOptions = [
  { value: "all", label: "All statuses" },
  ...Object.entries(statusLabels).map(([value, label]) => ({
    value,
    label,
  })),
];

function MapController({
  reports,
  userPosition,
  selectedReport,
}: {
  reports: MapReport[];
  userPosition: [number, number] | null;
  selectedReport: MapReport | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedReport) {
      map.flyTo(
        [selectedReport.latitude, selectedReport.longitude],
        Math.max(map.getZoom(), 15),
        { duration: 0.7 }
      );
      return;
    }

    if (userPosition) {
      map.flyTo(userPosition, 15, { duration: 0.7 });
      return;
    }

    if (reports.length === 1) {
      map.flyTo(
        [reports[0].latitude, reports[0].longitude],
        14,
        { duration: 0.7 }
      );
      return;
    }

    if (reports.length > 1) {
      map.fitBounds(
        reports.map(
          (report) =>
            [report.latitude, report.longitude] as [
              number,
              number
            ]
        ),
        {
          padding: [55, 55],
          maxZoom: 14,
        }
      );
      return;
    }

    map.setView(DEFAULT_CENTER, 5);
  }, [map, reports, userPosition, selectedReport]);

  return null;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function MapLoading() {
  return (
    <div className="flex h-full items-center justify-center bg-[#F3F3ED]">
      <div className="text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-[#DFDFD5] border-t-[#D6A817]" />
        <p className="mt-3 text-xs font-semibold text-[#85857D]">
          Initializing map...
        </p>
      </div>
    </div>
  );
}

export default function LeafletMap({
  reports,
}: {
  reports: MapReport[];
}) {
  const [mapKey, setMapKey] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [mapStyle, setMapStyle] = useState<MapStyle>("street");
  const [selectedReport, setSelectedReport] =
    useState<MapReport | null>(null);
  const [userPosition, setUserPosition] =
    useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setMapKey(1);
  }, []);

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reports.filter((report) => {
      const matchesCategory =
        category === "all" || report.category === category;

      const matchesStatus =
        status === "all" || report.status === status;

      const matchesSearch =
        !query ||
        report.title.toLowerCase().includes(query) ||
        report.description.toLowerCase().includes(query) ||
        (report.location_text ?? "").toLowerCase().includes(query) ||
        (categoryLabels[report.category] ?? "")
          .toLowerCase()
          .includes(query);

      return (
        matchesCategory &&
        matchesStatus &&
        matchesSearch
      );
    });
  }, [reports, search, category, status]);

  const statistics = useMemo(
    () =>
      Object.entries(statusLabels).map(([key, label]) => ({
        key,
        label,
        count: reports.filter((report) => report.status === key).length,
        color: statusColors[key],
      })),
    [reports]
  );

  function locateMe() {
    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support location services."
      );
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition([
          position.coords.latitude,
          position.coords.longitude,
        ]);
        setSelectedReport(null);
        setLocating(false);
      },
      (error) => {
        const messages: Record<number, string> = {
          1: "Location permission was denied. Please enable it in your browser.",
          2: "Your current location is unavailable.",
          3: "Location request timed out. Please try again.",
        };

        setLocationError(
          messages[error.code] ?? "Unable to retrieve your location."
        );
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    );
  }

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setStatus("all");
    setSelectedReport(null);
    setUserPosition(null);
    setLocationError("");
  }

  const tileConfig =
    mapStyle === "street"
      ? {
          url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }
      : {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          attribution:
            'Tiles &copy; <a href="https://www.esri.com/">Esri</a> and its data providers',
        };

  return (
    <div className="space-y-5">
      {/* Overview */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {statistics.map((item) => (
          <button
            type="button"
            key={item.key}
            onClick={() => {
              setStatus(
                status === item.key ? "all" : item.key
              );
              setSelectedReport(null);
            }}
            className={`rounded-2xl border bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm ${
              status === item.key
                ? "border-[#D6A817] ring-2 ring-[#F2C230]/20"
                : "border-[#E9E9E1]"
            }`}
          >
            <span
              className="mb-3 block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />

            <p className="text-2xl font-extrabold tracking-tight text-[#171717]">
              {item.count}
            </p>

            <p className="mt-1 text-[10px] font-semibold text-[#85857D]">
              {item.label}
            </p>
          </button>
        ))}
      </section>

      {/* Search and filters */}
      <section className="rounded-[22px] border border-[#E8E8E1] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#96968D]"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reports, descriptions or locations..."
              className="h-12 w-full rounded-xl border border-[#E8E8E1] bg-[#FAFAF7] pl-11 pr-4 text-sm outline-none transition-all placeholder:text-[#A2A197] focus:border-[#D6A817] focus:ring-2 focus:ring-[#F2C230]/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <SlidersHorizontal
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#85857D]"
              />

              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setSelectedReport(null);
                }}
                className="h-12 w-full min-w-0 appearance-none rounded-xl border border-[#E8E8E1] bg-white pl-9 pr-8 text-xs font-semibold text-[#44443D] outline-none focus:border-[#D6A817] sm:w-[175px]"
              >
                {categoryOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative min-w-0 flex-1 sm:flex-none">
              <Layers
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#85857D]"
              />

              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setSelectedReport(null);
                }}
                className="h-12 w-full min-w-0 appearance-none rounded-xl border border-[#E8E8E1] bg-white pl-9 pr-8 text-xs font-semibold text-[#44443D] outline-none focus:border-[#D6A817] sm:w-[160px]"
              >
                {statusOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((value) => !value)}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#E8E8E1] px-4 text-xs font-bold text-[#44443D] transition-colors hover:bg-[#FAFAF7]"
            >
              More
              <ChevronDown
                size={14}
                className={`transition-transform ${filtersOpen ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>

        {filtersOpen && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEEEA] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#85857D]">
                Map display
              </span>

              <button
                type="button"
                onClick={() => setMapStyle("street")}
                className={`rounded-lg px-3 py-2 text-[11px] font-bold ${
                  mapStyle === "street"
                    ? "bg-[#171717] text-white"
                    : "bg-[#F5F5F0] text-[#66665D]"
                }`}
              >
                Street
              </button>

              <button
                type="button"
                onClick={() => setMapStyle("satellite")}
                className={`rounded-lg px-3 py-2 text-[11px] font-bold ${
                  mapStyle === "satellite"
                    ? "bg-[#171717] text-white"
                    : "bg-[#F5F5F0] text-[#66665D]"
                }`}
              >
                Satellite
              </button>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[#99730C] hover:text-[#171717]"
            >
              Clear all filters
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEEEA] pt-4">
          <p className="text-xs text-[#85857D]">
            Showing{" "}
            <strong className="text-[#171717]">
              {filteredReports.length}
            </strong>{" "}
            of {reports.length} mapped reports
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-bold text-[#99730C] hover:text-[#171717]"
          >
            Reset
          </button>
        </div>
      </section>

      {/* Interactive map */}
      <section className="overflow-hidden rounded-[24px] border border-[#E8E8E1] bg-white p-2 shadow-[0_10px_35px_rgba(0,0,0,0.035)] sm:p-3">
        <div className="relative h-[540px] overflow-hidden rounded-[18px] bg-[#F1F1EA] sm:h-[650px] lg:h-[720px]">
          {mapKey === 0 ? (
            <MapLoading />
          ) : (
            <MapContainer
              key={mapKey}
              center={DEFAULT_CENTER}
              zoom={5}
              scrollWheelZoom
              zoomControl={false}
              className="h-full w-full"
            >
              <TileLayer
                key={mapStyle}
                attribution={tileConfig.attribution}
                url={tileConfig.url}
                maxZoom={19}
              />

              <MapController
                reports={filteredReports}
                userPosition={userPosition}
                selectedReport={selectedReport}
              />

              {filteredReports.map((report) => {
                const selected = selectedReport?.id === report.id;

                return (
                  <CircleMarker
                    key={report.id}
                    center={[report.latitude, report.longitude]}
                    radius={selected ? 13 : 9}
                    pathOptions={{
                      color: "#FFFFFF",
                      weight: selected ? 4 : 2.5,
                      fillColor:
                        statusColors[report.status] ?? "#D6A817",
                      fillOpacity: 0.95,
                    }}
                    eventHandlers={{
                      click: () => setSelectedReport(report),
                    }}
                  />
                );
              })}

              {userPosition && (
                <CircleMarker
                  center={userPosition}
                  radius={8}
                  pathOptions={{
                    color: "#FFFFFF",
                    weight: 3,
                    fillColor: "#2563EB",
                    fillOpacity: 1,
                  }}
                />
              )}
            </MapContainer>
          )}

          {/* Map controls */}
          {mapKey !== 0 && (
            <div className="absolute right-4 top-4 z-[1000] flex flex-col gap-2">
              <button
                type="button"
                onClick={locateMe}
                disabled={locating}
                title="Locate me"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E8E1] bg-white text-[#292923] shadow-md transition-colors hover:bg-[#FFF9E8] disabled:opacity-60"
              >
                {locating ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#D6A817] border-t-transparent" />
                ) : (
                  <LocateFixed size={19} />
                )}
              </button>
            </div>
          )}

          {/* Selected report panel */}
          {selectedReport && (
            <div className="absolute bottom-4 left-4 right-4 z-[1000] rounded-2xl border border-[#E8E8E1] bg-white p-4 shadow-xl sm:bottom-5 sm:left-5 sm:right-auto sm:w-[360px]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex rounded-full bg-[#FFF4D2] px-2.5 py-1 text-[9px] font-bold text-[#80610D]">
                    {categoryLabels[selectedReport.category] ?? "Other"}
                  </span>

                  <h3 className="mt-3 text-sm font-extrabold text-[#171717]">
                    {selectedReport.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5F5F0] text-[#77776F] hover:bg-[#ECECE5]"
                  aria-label="Close report details"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="mt-2 line-clamp-3 text-xs leading-5 text-[#85857D]">
                {selectedReport.description || "No description provided."}
              </p>

              {selectedReport.location_text && (
                <p className="mt-3 flex items-start gap-2 text-[10px] text-[#77776F]">
                  <MapPin size={13} className="mt-0.5 shrink-0" />
                  {selectedReport.location_text}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEEEA] pt-3">
                <span
                  className="rounded-full px-3 py-1.5 text-[10px] font-bold"
                  style={{
                    color:
                      statusColors[selectedReport.status] ?? "#777777",
                    backgroundColor: `${statusColors[selectedReport.status] ?? "#777777"}15`,
                  }}
                >
                  {statusLabels[selectedReport.status] ?? selectedReport.status}
                </span>

                <span className="flex items-center gap-1 text-[10px] text-[#85857D]">
                  <CalendarDays size={12} />
                  {formatDate(selectedReport.created_at)}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-[10px] font-semibold capitalize text-[#85857D]">
                  {selectedReport.severity} severity
                </span>

                <span className="flex items-center gap-1 text-[10px] font-bold text-[#99730C]">
                  Report location
                  <ArrowUpRight size={13} />
                </span>
              </div>
            </div>
          )}

          {/* Empty state */}
          {filteredReports.length === 0 && mapKey !== 0 && (
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-[500] w-[min(85%,340px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#E8E8E1] bg-white/95 p-6 text-center shadow-xl backdrop-blur">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF4D2] text-[#99730C]">
                <MapPin size={23} />
              </span>

              <h3 className="mt-4 text-sm font-bold text-[#171717]">
                No mapped reports found
              </h3>

              <p className="mt-2 text-xs leading-5 text-[#85857D]">
                {reports.length === 0
                  ? "Reports with valid geographic coordinates will appear here."
                  : "Try adjusting your search or filters to find other reports."}
              </p>
            </div>
          )}
        </div>

        {/* Map footer */}
        <div className="flex flex-col justify-between gap-3 px-3 py-4 sm:flex-row sm:items-center sm:px-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {Object.entries(statusColors).map(([key, color]) => (
              <span
                key={key}
                className="flex items-center gap-1.5 text-[10px] font-semibold text-[#77776F]"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {statusLabels[key]}
              </span>
            ))}
          </div>

          <span className="flex items-center gap-1 text-[10px] text-[#929289]">
            <Navigation size={12} />
            OpenStreetMap / Esri map data
          </span>
        </div>
      </section>

      {/* Location error */}
      {locationError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-xs text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{locationError}</span>
          <button
            type="button"
            onClick={() => setLocationError("")}
            className="ml-auto shrink-0"
            aria-label="Dismiss location error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Map information */}
      <div className="flex items-start gap-2 px-1 text-[10px] leading-5 text-[#929289]">
        <Crosshair size={13} className="mt-0.5 shrink-0" />
        Report markers represent submitted coordinates and are not
        independently verified locations. Map data is provided by
        OpenStreetMap and Esri, depending on the selected layer.
      </div>
    </div>
  );
}
