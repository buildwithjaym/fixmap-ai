
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  FileText,
  ImageIcon,
  Layers,
  LoaderCircle,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { toast } from "sonner";

import type { AdminMapReport } from "./admin-community-map";

const STATUSES = [
  "submitted",
  "under_review",
  "verified",
  "in_progress",
  "resolved",
  "rejected",
] as const;

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; badge: string; marker: string }
> = {
  submitted: {
    label: "Submitted",
    color: "#2563EB",
    badge: "bg-blue-50 text-blue-700 border-blue-100",
    marker: "#2563EB",
  },
  under_review: {
    label: "Under review",
    color: "#D6A817",
    badge: "bg-amber-50 text-amber-800 border-amber-100",
    marker: "#D6A817",
  },
  verified: {
    label: "Verified",
    color: "#8B5CF6",
    badge: "bg-violet-50 text-violet-700 border-violet-100",
    marker: "#8B5CF6",
  },
  in_progress: {
    label: "In progress",
    color: "#EA8733",
    badge: "bg-orange-50 text-orange-700 border-orange-100",
    marker: "#EA8733",
  },
  resolved: {
    label: "Resolved",
    color: "#26945C",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
    marker: "#26945C",
  },
  rejected: {
    label: "Rejected",
    color: "#DC5555",
    badge: "bg-red-50 text-red-700 border-red-100",
    marker: "#DC5555",
  },
};

const SEVERITY_CONFIG: Record<
  string,
  { label: string; style: string }
> = {
  low: {
    label: "Low",
    style: "bg-emerald-50 text-emerald-700",
  },
  medium: {
    label: "Medium",
    style: "bg-amber-50 text-amber-800",
  },
  high: {
    label: "High",
    style: "bg-orange-50 text-orange-700",
  },
  critical: {
    label: "Critical",
    style: "bg-red-50 text-red-700",
  },
};

const CATEGORY_LABELS: Record<string, string> = {
  road_damage: "Road damage",
  broken_streetlight: "Broken streetlight",
  flooding_drainage: "Flooding and drainage",
  damaged_sidewalk: "Damaged sidewalk",
  damaged_public_facility: "Damaged public facility",
  other: "Other infrastructure concern",
};

function formatLabel(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function createMarkerIcon(
  status: string,
  selected: boolean
) {
  const color =
    STATUS_CONFIG[status]?.marker ?? "#777777";

  const size = selected ? 40 : 32;

  return L.divIcon({
    className: "fixmap-admin-marker",
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        background:${color};
        border:3px solid white;
        box-shadow:0 3px 12px rgba(0,0,0,0.25);
        outline:${selected ? "3px solid rgba(214,168,23,0.4)" : "none"};
      ">
        <span style="
          width:9px;
          height:9px;
          border-radius:50%;
          background:white;
        "></span>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
  });
}

function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold ${
        config?.badge ?? "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{
          backgroundColor: config?.color ?? "#777777",
        }}
      />
      {config?.label ?? formatLabel(status)}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const config = SEVERITY_CONFIG[severity];

  return (
    <span
      className={`rounded-lg px-3 py-1.5 text-[10px] font-bold ${
        config?.style ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {config?.label ?? formatLabel(severity)} severity
    </span>
  );
}

function MapStatistics({
  reports,
}: {
  reports: AdminMapReport[];
}) {
  const counts = useMemo(
    () => ({
      total: reports.length,
      submitted: reports.filter(
        (report) => report.status === "submitted"
      ).length,
      ongoing: reports.filter(
        (report) =>
          report.status === "under_review" ||
          report.status === "verified" ||
          report.status === "in_progress"
      ).length,
      resolved: reports.filter(
        (report) => report.status === "resolved"
      ).length,
    }),
    [reports]
  );

  const items = [
    {
      label: "Total reports",
      value: counts.total,
      icon: FileText,
      color: "bg-[#FFF4D2] text-[#99730C]",
    },
    {
      label: "Submitted",
      value: counts.submitted,
      icon: Clock3,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Ongoing",
      value: counts.ongoing,
      icon: Activity,
      color: "bg-orange-50 text-orange-700",
    },
    {
      label: "Resolved",
      value: counts.resolved,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.label}
            className="rounded-xl border border-[#EAEAE3] bg-white p-3.5 sm:p-4"
          >
            <div className="flex items-center justify-between">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon size={17} />
              </span>

              <span className="text-2xl font-extrabold text-[#171717]">
                {item.value}
              </span>
            </div>

            <p className="mt-3 text-[10px] font-semibold text-[#85857D]">
              {item.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminMapCanvas({
  reports,
}: {
  reports: AdminMapReport[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);

  const [localReports, setLocalReports] = useState(reports);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [savingStatus, setSavingStatus] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [locationCopied, setLocationCopied] = useState(false);

  useEffect(() => {
    setLocalReports(reports);
  }, [reports]);

  const categories = useMemo(
    () => Array.from(new Set(localReports.map((r) => r.category))),
    [localReports]
  );

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return localReports.filter((report) => {
      const matchesSearch =
        !query ||
        report.title.toLowerCase().includes(query) ||
        report.description.toLowerCase().includes(query) ||
        (report.location_text ?? "").toLowerCase().includes(query);

      return (
        matchesSearch &&
        (statusFilter === "all" ||
          report.status === statusFilter) &&
        (categoryFilter === "all" ||
          report.category === categoryFilter)
      );
    });
  }, [
    localReports,
    search,
    statusFilter,
    categoryFilter,
  ]);

  const selectedReport = useMemo(
    () =>
      localReports.find((report) => report.id === selectedId) ??
      null,
    [localReports, selectedId]
  );

  const closeDetails = useCallback(() => {
    setSelectedId(null);
    setActiveImage(0);
  }, []);

  const selectReport = useCallback((report: AdminMapReport) => {
    setSelectedId(report.id);
    setActiveImage(0);
  }, []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [12.8797, 121.774],
      zoom: 6,
      scrollWheelZoom: true,
      zoomControl: false,
    });

    mapRef.current = map;

    L.control.zoom({ position: "bottomleft" }).addTo(map);

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }
    ).addTo(map);

    const layer = L.layerGroup().addTo(map);
    markerLayerRef.current = layer;

    return () => {
      layer.clearLayers();
      map.remove();

      mapRef.current = null;
      markerLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;

    if (!map || !layer) return;

    layer.clearLayers();

    filteredReports.forEach((report) => {
      const marker = L.marker(
        [report.latitude, report.longitude],
        {
          icon: createMarkerIcon(
            report.status,
            selectedId === report.id
          ),
          title: report.title,
          alt: report.title,
        }
      );

      marker.on("click", () => {
        selectReport(report);
      });

      marker.addTo(layer);
    });
  }, [filteredReports, selectedId, selectReport]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !selectedReport) return;

    map.flyTo(
      [selectedReport.latitude, selectedReport.longitude],
      Math.max(map.getZoom(), 15),
      { duration: 0.5 }
    );
  }, [selectedReport]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || selectedId || filteredReports.length === 0) {
      return;
    }

    if (filteredReports.length === 1) {
      map.flyTo(
        [
          filteredReports[0].latitude,
          filteredReports[0].longitude,
        ],
        14,
        { duration: 0.5 }
      );
      return;
    }

    const bounds = L.latLngBounds(
      filteredReports.map(
        (report) =>
          [report.latitude, report.longitude] as L.LatLngTuple
      )
    );

    map.fitBounds(bounds, {
      padding: [55, 55],
      maxZoom: 14,
    });
  }, [filteredReports, selectedId]);

  async function updateStatus(newStatus: string) {
    if (
      !selectedReport ||
      savingStatus ||
      selectedReport.status === newStatus
    ) {
      return;
    }

    setSavingStatus(true);

    try {
      const response = await fetch(
        `/api/admin/reports/${selectedReport.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const result: { error?: string } = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to update report status."
        );
      }

      setLocalReports((current) =>
        current.map((report) =>
          report.id === selectedReport.id
            ? { ...report, status: newStatus }
            : report
        )
      );

      toast.success(
        `Report status changed to ${
          STATUS_CONFIG[newStatus]?.label ?? formatLabel(newStatus)
        }.`
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the report."
      );
    } finally {
      setSavingStatus(false);
    }
  }

  async function copyCoordinates() {
    if (!selectedReport) return;

    try {
      await navigator.clipboard.writeText(
        `${selectedReport.latitude}, ${selectedReport.longitude}`
      );

      setLocationCopied(true);
      toast.success("Coordinates copied.");
      window.setTimeout(() => setLocationCopied(false), 2000);
    } catch {
      toast.error("Unable to copy coordinates.");
    }
  }

  const activePhoto = selectedReport?.imageUrls[activeImage];

  return (
    <div className="space-y-4">
      <MapStatistics reports={localReports} />

      <section className="overflow-hidden rounded-2xl border border-[#EAEAE3] bg-white">
        <div className="border-b border-[#EEEEEA] p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
                <p className="text-[10px] font-bold tracking-[1.5px] text-[#99730C]">
                  LIVE COMMUNITY OVERVIEW
                </p>
              </div>

              <h2 className="mt-2 text-base font-extrabold text-[#171717]">
                Report locations
              </h2>

              <p className="mt-1 text-xs text-[#85857D]">
                Select a map marker to inspect and manage a report.
              </p>
            </div>

            <span className="w-fit rounded-lg bg-[#FFF4D2] px-3 py-2 text-[11px] font-bold text-[#92700D]">
              {filteredReports.length} of {localReports.length} reports
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#999990]"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search reports or locations..."
                className="h-11 w-full rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] pl-10 pr-3 text-xs text-[#171717] outline-none transition focus:border-[#D6A817] focus:bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filter by status"
              className="h-11 rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] px-3 text-xs font-semibold text-[#55554E] outline-none focus:border-[#D6A817]"
            >
              <option value="all">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_CONFIG[status].label}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
              aria-label="Filter by category"
              className="h-11 rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] px-3 text-xs font-semibold text-[#55554E] outline-none focus:border-[#D6A817]"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_LABELS[category] ??
                    formatLabel(category)}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEEEA] pt-4">
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {STATUSES.map((status) => (
                <span
                  key={status}
                  className="flex items-center gap-1.5 text-[9px] font-semibold text-[#85857D]"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: STATUS_CONFIG[status].color,
                    }}
                  />
                  {STATUS_CONFIG[status].label}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setCategoryFilter("all");
                closeDetails();
              }}
              className="text-[10px] font-bold text-[#99730C] transition hover:text-[#171717]"
            >
              Reset filters
            </button>
          </div>
        </div>

        <div className="relative h-[560px] overflow-hidden bg-[#F0F0EB] sm:h-[680px]">
          <div
            ref={containerRef}
            className="absolute inset-0 z-0 h-full w-full"
          />

          {filteredReports.length === 0 && (
            <div className="pointer-events-none absolute inset-0 z-[400] flex items-center justify-center p-4">
              <div className="rounded-2xl border border-[#EAEAE3] bg-white/95 p-6 text-center shadow-lg backdrop-blur">
                <MapPin
                  size={27}
                  className="mx-auto text-[#B18A16]"
                />
                <h3 className="mt-3 text-sm font-bold text-[#171717]">
                  No reports found
                </h3>
                <p className="mt-2 text-xs text-[#85857D]">
                  Try changing your search or filters.
                </p>
              </div>
            </div>
          )}

          <div className="pointer-events-none absolute right-3 top-3 z-[400] rounded-xl border border-[#EAEAE3] bg-white/95 px-3 py-2 shadow-sm">
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#85857D]">
              Map provider
            </p>
            <p className="mt-1 text-[11px] font-bold text-[#171717]">
              OpenStreetMap
            </p>
          </div>

          {selectedReport && (
            <div
              className="absolute inset-0 z-[1000] flex items-end justify-center bg-black/25 sm:items-stretch sm:justify-end sm:bg-transparent sm:p-3"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  closeDetails();
                }
              }}
            >
              <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="map-report-title"
                className="flex max-h-[88%] w-full flex-col overflow-hidden rounded-t-[22px] border border-[#EAEAE3] bg-white shadow-2xl sm:max-h-full sm:w-[410px] sm:rounded-2xl"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#EEEEEA] p-4 sm:p-5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#99730C]">
                      <FileText size={19} />
                    </span>

                    <div className="min-w-0">
                      <p className="text-[9px] font-bold tracking-[1.5px] text-[#99730C]">
                        REPORT DETAILS
                      </p>

                      <h2
                        id="map-report-title"
                        className="mt-1 break-words text-sm font-extrabold text-[#171717]"
                      >
                        {selectedReport.title}
                      </h2>

                      <p className="mt-1 text-[10px] text-[#85857D]">
                        {CATEGORY_LABELS[selectedReport.category] ??
                          formatLabel(selectedReport.category)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeDetails}
                    aria-label="Close report details"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EAEAE3] text-[#77776F] transition hover:bg-[#F5F5F1]"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto">
                  <div className="space-y-5 p-4 sm:p-5">
                    <div className="flex flex-wrap gap-2">
                      <StatusBadge status={selectedReport.status} />
                      <SeverityBadge severity={selectedReport.severity} />
                    </div>

                    <section>
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-[10px] font-bold tracking-wider text-[#85857D]">
                          SUBMITTED PHOTOGRAPHS
                        </h3>

                        <span className="text-[10px] font-semibold text-[#85857D]">
                          {selectedReport.imageUrls.length} images
                        </span>
                      </div>

                      {selectedReport.imageUrls.length > 0 ? (
                        <div className="space-y-3">
                          <div className="group relative aspect-[16/10] overflow-hidden rounded-xl bg-[#F4F4EF]">
                            <img
                              src={activePhoto}
                              alt={`Report evidence ${activeImage + 1}`}
                              className="h-full w-full object-cover"
                            />

                            {selectedReport.imageUrls.length > 1 && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveImage((current) =>
                                      current === 0
                                        ? selectedReport.imageUrls.length - 1
                                        : current - 1
                                    )
                                  }
                                  aria-label="Previous photograph"
                                  className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white shadow-lg transition hover:bg-black"
                                >
                                  <ChevronLeft size={18} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveImage((current) =>
                                      (current + 1) %
                                      selectedReport.imageUrls.length
                                    )
                                  }
                                  aria-label="Next photograph"
                                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white shadow-lg transition hover:bg-black"
                                >
                                  <ChevronRight size={18} />
                                </button>

                                <span className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-2.5 py-1.5 text-[10px] font-bold text-white">
                                  {activeImage + 1} /{" "}
                                  {selectedReport.imageUrls.length}
                                </span>
                              </>
                            )}
                          </div>

                          {selectedReport.imageUrls.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto pb-1">
                              {selectedReport.imageUrls.map(
                                (url, index) => (
                                  <button
                                    key={url}
                                    type="button"
                                    onClick={() => setActiveImage(index)}
                                    aria-label={`View photograph ${index + 1}`}
                                    aria-pressed={activeImage === index}
                                    className={`h-[65px] w-[75px] shrink-0 overflow-hidden rounded-lg border-2 transition ${
                                      activeImage === index
                                        ? "border-[#D6A817]"
                                        : "border-transparent opacity-70 hover:opacity-100"
                                    }`}
                                  >
                                    <img
                                      src={url}
                                      alt={`Thumbnail ${index + 1}`}
                                      loading="lazy"
                                      className="h-full w-full object-cover"
                                    />
                                  </button>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DDDDD5] bg-[#FAFAF8] px-4 py-8 text-center">
                          <ImageIcon
                            size={25}
                            className="text-[#AAAAA1]"
                          />
                          <p className="mt-3 text-xs font-bold text-[#55554E]">
                            No photographs available
                          </p>
                          <p className="mt-1 text-[10px] text-[#85857D]">
                            No uploaded evidence was found for this report.
                          </p>
                        </div>
                      )}
                    </section>

                    <section>
                      <h3 className="text-[10px] font-bold tracking-wider text-[#85857D]">
                        REPORT DESCRIPTION
                      </h3>

                      <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-[#55554E]">
                        {selectedReport.description ||
                          "No description provided."}
                      </p>
                    </section>

                    <section className="rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] p-4">
                      <div className="flex items-center gap-2">
                        <MapPin
                          size={16}
                          className="text-[#99730C]"
                        />
                        <h3 className="text-xs font-bold text-[#171717]">
                          Report location
                        </h3>
                      </div>

                      <p className="mt-2 text-xs leading-5 text-[#55554E]">
                        {selectedReport.location_text ||
                          "No location description provided."}
                      </p>

                      <button
                        type="button"
                        onClick={copyCoordinates}
                        className="mt-3 flex w-full items-center justify-between gap-2 rounded-lg border border-[#EAEAE3] bg-white p-3 text-left transition hover:bg-[#FFFDF6]"
                      >
                        <span className="break-all font-mono text-[10px] text-[#77776F]">
                          {selectedReport.latitude.toFixed(6)},{" "}
                          {selectedReport.longitude.toFixed(6)}
                        </span>

                        <span className="shrink-0 text-[10px] font-bold text-[#99730C]">
                          {locationCopied ? (
                            <Check size={14} />
                          ) : (
                            "Copy"
                          )}
                        </span>
                      </button>

                      <a
                        href={`https://www.openstreetmap.org/?mlat=${selectedReport.latitude}&mlon=${selectedReport.longitude}#map=17/${selectedReport.latitude}/${selectedReport.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 flex items-center justify-center gap-2 text-[10px] font-bold text-[#99730C] hover:text-[#171717]"
                      >
                        <Navigation size={13} />
                        Open location in map
                        <ExternalLink size={12} />
                      </a>
                    </section>

                    <section>
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={14}
                          className="text-[#99730C]"
                        />
                        <p className="text-[10px] font-bold text-[#85857D]">
                          SUBMISSION DATE
                        </p>
                      </div>

                      <p className="mt-2 text-xs font-semibold text-[#55554E]">
                        {formatDate(selectedReport.created_at)}
                      </p>
                    </section>

                    <section className="rounded-xl border border-[#EAEAE3] p-4">
                      <div className="flex items-start gap-2">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#99730C]">
                          <ShieldCheck size={17} />
                        </span>

                        <div>
                          <h3 className="text-xs font-extrabold text-[#171717]">
                            Manage report status
                          </h3>

                          <p className="mt-1 text-[10px] leading-5 text-[#85857D]">
                            Choose a new status to update this report immediately.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        {STATUSES.map((status) => {
                          const config = STATUS_CONFIG[status];
                          const active =
                            selectedReport.status === status;

                          return (
                            <button
                              key={status}
                              type="button"
                              disabled={savingStatus || active}
                              onClick={() => updateStatus(status)}
                              aria-pressed={active}
                              className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition ${
                                active
                                  ? "border-[#D6A817] bg-[#FFFCF2]"
                                  : "border-[#EAEAE3] bg-white hover:border-[#D6A817] hover:bg-[#FFFCF2]"
                              } disabled:cursor-default disabled:opacity-100`}
                            >
                              <span className="flex items-center gap-2.5">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                                  style={{
                                    background: config.color,
                                  }}
                                />

                                <span className="text-xs font-semibold text-[#39382F]">
                                  {config.label}
                                </span>
                              </span>

                              {savingStatus &&
                              !active &&
                              !STATUS_CONFIG[status]
                                ? null
                                : null}

                              {active ? (
                                <span className="flex items-center gap-1 text-[10px] font-bold text-[#99730C]">
                                  <CheckCircle2 size={15} />
                                  Current
                                </span>
                              ) : savingStatus ? (
                                <LoaderCircle
                                  size={15}
                                  className="animate-spin text-[#99730C]"
                                />
                              ) : (
                                <ArrowRight
                                  size={14}
                                  className="text-[#AAAAA1]"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {savingStatus && (
                        <p className="mt-3 flex items-center gap-2 text-[10px] font-semibold text-[#99730C]">
                          <LoaderCircle
                            size={13}
                            className="animate-spin"
                          />
                          Saving status change...
                        </p>
                      )}

                      <p className="mt-3 text-[10px] leading-5 text-[#85857D]">
                        Status changes are submitted to the server.
                        The new status is shown after a successful update.
                      </p>
                    </section>

                    <div className="rounded-xl bg-[#FAFAF8] p-3">
                      <p className="text-[9px] font-bold tracking-wider text-[#85857D]">
                        REPORT REFERENCE
                      </p>

                      <p className="mt-2 break-all font-mono text-[10px] text-[#55554E]">
                        {selectedReport.id}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[#EEEEEA] bg-white p-4">
                  <Link
                    href={`/admin/reports?report=${encodeURIComponent(
                      selectedReport.id
                    )}`}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-3 text-center text-[10px] font-bold text-white transition hover:bg-[#333333]"
                  >
                    Open full report
                    <ExternalLink size={13} />
                  </Link>

                  <button
                    type="button"
                    onClick={closeDetails}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#EAEAE3] px-3 text-[10px] font-bold text-[#55554E] transition hover:bg-[#F7F7F3]"
                  >
                    <Navigation size={14} />
                    Back to map
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEEEEA] px-4 py-3">
          <p className="text-[10px] text-[#85857D]">
            <span className="font-bold text-[#171717]">
              {filteredReports.length}
            </span>{" "}
            mapped reports displayed
          </p>

          <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#85857D]">
            <Layers size={13} />
            OpenStreetMap
          </span>
        </div>
      </section>
    </div>
  );
}
