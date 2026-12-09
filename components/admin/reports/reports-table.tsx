
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  X,
  Eye,
  MapPin,
  CalendarDays,
  UserRound,
  Image as ImageIcon,
  ChevronDown,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldCheck,
  LoaderCircle,
  Save,
  History,
  Sparkles,
  ExternalLink,
  ZoomIn,
} from "lucide-react";
import { toast } from "sonner";

export type ReportStatus =
  | "submitted"
  | "under_review"
  | "verified"
  | "in_progress"
  | "resolved"
  | "rejected";

export interface ManagedReport {
  id: string;
  reporter_id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: ReportStatus;
  latitude: number | null;
  longitude: number | null;
  location_text: string | null;
  created_at: string;
  updated_at: string;
  ai_suggested_category: string | null;
  ai_suggested_severity: string | null;
  ai_confidence: number | null;
  ai_analysis: unknown;
  ai_model: string | null;
  ai_analyzed_at: string | null;
  resident: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  };
  media: {
    id: string;
    storage_path: string;
    mime_type: string;
    file_size_bytes: number;
    created_at: string;
    url: string | null;
  }[];
  history: {
    id: string;
    old_status: string | null;
    new_status: string;
    changed_by: string | null;
    note: string | null;
    created_at: string;
  }[];
}

const STATUS_OPTIONS: { value: ReportStatus; label: string }[] = [
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "verified", label: "Verified" },
  { value: "in_progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_STYLES: Record<ReportStatus, string> = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  verified: "bg-violet-50 text-violet-700",
  in_progress: "bg-orange-50 text-orange-700",
  resolved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

const SEVERITY_STYLES: Record<string, string> = {
  low: "bg-emerald-50 text-emerald-700",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-orange-50 text-orange-700",
  critical: "bg-red-50 text-red-700",
};

function formatLabel(value: string | null | undefined) {
  if (!value) return "Not specified";

  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${STATUS_STYLES[status]}`}
    >
      {formatLabel(status)}
    </span>
  );
}

function Confidence({ value }: { value: number | null }) {
  if (value === null || !Number.isFinite(value)) {
    return <span className="text-xs text-[#999990]">Not available</span>;
  }

  const percentage = Math.round(value <= 1 ? value * 100 : value);

  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EEEEEA]">
        <div
          className="h-full rounded-full bg-[#D6A817]"
          style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
        />
      </div>
      <span className="text-xs font-bold text-[#171717]">
        {percentage}%
      </span>
    </div>
  );
}

function getAiText(value: unknown): string[] {
  if (!value) return [];

  const result: string[] = [];

  function collect(item: unknown, depth = 0) {
    if (depth > 4 || item === null || item === undefined) return;

    if (typeof item === "string") {
      const clean = item.trim();
      if (clean && clean.length < 2000) result.push(clean);
      return;
    }

    if (Array.isArray(item)) {
      item.forEach((entry) => collect(entry, depth + 1));
      return;
    }

    if (typeof item === "object") {
      const object = item as Record<string, unknown>;

      const preferredKeys = [
        "summary",
        "observation",
        "observations",
        "description",
        "reason",
        "reasoning",
        "analysis",
        "recommendation",
        "recommendations",
        "suggestion",
        "suggestions",
        "risk",
        "risk_assessment",
        "findings",
      ];

      preferredKeys.forEach((key) => {
        if (key in object) collect(object[key], depth + 1);
      });
    }
  }

  collect(value);

  return [...new Set(result)].slice(0, 10);
}

function Modal({
  children,
  onClose,
  wide = false,
}: {
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`max-h-[92dvh] w-full overflow-y-auto rounded-2xl bg-[#FAFAF8] shadow-2xl ${
          wide ? "max-w-4xl" : "max-w-xl"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export default function ReportsTable({
  reports: initialReports,
  initialReportId = null,
}: {
  reports: ManagedReport[];
  initialReportId?: string | null;
}) {
  const router = useRouter();

  const [reports, setReports] = useState(initialReports);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const [selected, setSelected] = useState<ManagedReport | null>(() =>
    initialReportId
      ? initialReports.find((report) => report.id === initialReportId) ?? null
      : null
  );
  const [editing, setEditing] = useState<ManagedReport | null>(null);
  const [newStatus, setNewStatus] = useState<ReportStatus>("under_review");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const categories = useMemo(
    () => [...new Set(reports.map((r) => r.category))].sort(),
    [reports]
  );

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...reports]
      .filter((report) => {
        const matchesSearch =
          !query ||
          report.title.toLowerCase().includes(query) ||
          report.description.toLowerCase().includes(query) ||
          report.resident.full_name.toLowerCase().includes(query) ||
          report.location_text?.toLowerCase().includes(query);

        return (
          matchesSearch &&
          (statusFilter === "all" || report.status === statusFilter) &&
          (severityFilter === "all" || report.severity === severityFilter) &&
          (categoryFilter === "all" || report.category === categoryFilter)
        );
      })
      .sort((a, b) =>
        sortOrder === "newest"
          ? b.created_at.localeCompare(a.created_at)
          : a.created_at.localeCompare(b.created_at)
      );
  }, [
    reports,
    search,
    statusFilter,
    severityFilter,
    categoryFilter,
    sortOrder,
  ]);

  function openStatusEditor(report: ManagedReport) {
    setEditing(report);
    setNewStatus(report.status);
    setNote("");
  }

  async function saveStatus() {
    if (!editing || saving) return;

    if (newStatus === editing.status) {
      toast.error("Choose a different status.");
      return;
    }

    if (
      (newStatus === "rejected" || newStatus === "resolved") &&
      !note.trim()
    ) {
      toast.error(
        newStatus === "rejected"
          ? "Please provide a reason for rejecting this report."
          : "Please provide a resolution note."
      );
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `/api/admin/reports/${editing.id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: newStatus,
            note: note.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update report.");
      }

      toast.success("Report status updated.");

      setEditing(null);
      setSelected(null);

      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update report status."
      );
    } finally {
      setSaving(false);
    }
  }

  const aiText = selected ? getAiText(selected.ai_analysis) : [];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#EAEAE3] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999990]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search reports, residents, or locations..."
                className="h-11 w-full rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] pl-11 pr-4 text-xs text-[#171717] outline-none focus:border-[#D6A817]"
              />
            </div>

            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="h-11 rounded-xl border border-[#EAEAE3] bg-white px-3 text-xs font-semibold text-[#55554E] outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-10 rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] px-3 text-xs text-[#55554E] outline-none"
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            <select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
              className="h-10 rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] px-3 text-xs text-[#55554E] outline-none"
            >
              <option value="all">All severity levels</option>
              {["low", "medium", "high", "critical"].map((value) => (
                <option key={value} value={value}>
                  {formatLabel(value)}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="h-10 rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] px-3 text-xs text-[#55554E] outline-none"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {formatLabel(category)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-[#85857D]">
              Showing <strong className="text-[#171717]">{filteredReports.length}</strong> of{" "}
              <strong className="text-[#171717]">{reports.length}</strong> reports
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setSeverityFilter("all");
                setCategoryFilter("all");
                setSortOrder("newest");
              }}
              className="text-[11px] font-bold text-[#99730C] hover:underline"
            >
              Clear filters
            </button>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#EAEAE3] bg-white">
        <div className="flex items-center justify-between border-b border-[#EEEEEA] px-5 py-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#171717]">
              Community reports
            </h2>
            <p className="mt-1 text-[10px] text-[#85857D]">
              Select a report to inspect its details and evidence.
            </p>
          </div>
          <FileText size={19} className="text-[#A17B14]" />
        </div>

        {filteredReports.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F5F1]">
              <Search size={20} className="text-[#999990]" />
            </div>
            <h3 className="mt-4 text-sm font-bold text-[#171717]">
              No reports found
            </h3>
            <p className="mt-1 text-xs text-[#85857D]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#FAFAF8]">
                  <tr className="text-[10px] font-bold uppercase tracking-wider text-[#999990]">
                    <th className="px-5 py-4">Report</th>
                    <th className="px-4 py-4">Resident</th>
                    <th className="px-4 py-4">Severity</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Submitted</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EEEEEA]">
                  {filteredReports.map((report) => (
                    <tr key={report.id} className="transition hover:bg-[#FCFCFA]">
                      <td className="max-w-[260px] px-5 py-4">
                        <p className="truncate text-xs font-bold text-[#171717]">
                          {report.title}
                        </p>
                        <p className="mt-1 truncate text-[10px] text-[#85857D]">
                          {formatLabel(report.category)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="max-w-[150px] truncate text-xs font-semibold text-[#44443E]">
                          {report.resident.full_name}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${SEVERITY_STYLES[report.severity] ?? "bg-gray-100 text-gray-700"}`}>
                          {formatLabel(report.severity)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={report.status} />
                      </td>
                      <td className="px-4 py-4 text-[10px] text-[#85857D]">
                        {formatDate(report.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(report)}
                          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#171717] px-3 text-[10px] font-bold text-white transition hover:bg-[#333333]"
                        >
                          <Eye size={14} />
                          View report
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[#EEEEEA] md:hidden">
              {filteredReports.map((report) => (
                <article key={report.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#171717]">
                        {report.title}
                      </h3>
                      <p className="mt-1 text-[10px] text-[#85857D]">
                        {formatLabel(report.category)}
                      </p>
                    </div>
                    <StatusBadge status={report.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-lg px-2 py-1 text-[10px] font-bold ${SEVERITY_STYLES[report.severity] ?? "bg-gray-100 text-gray-700"}`}>
                      {formatLabel(report.severity)} severity
                    </span>
                    <span className="text-[10px] text-[#85857D]">
                      {report.resident.full_name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] text-[#999990]">
                      {formatDate(report.created_at)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelected(report)}
                      className="flex h-10 items-center gap-2 rounded-xl bg-[#171717] px-4 text-[11px] font-bold text-white hover:bg-[#333333]"
                    >
                      <Eye size={14} />
                      View details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {selected && (
        <Modal onClose={() => setSelected(null)} wide>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAEAE3] bg-white px-5 py-4 sm:px-7">
            <div>
              <p className="text-[9px] font-bold tracking-[1.7px] text-[#99730C]">
                REPORT DETAILS
              </p>
              <h2 className="mt-1 text-base font-extrabold text-[#171717]">
                Community submission
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close report details"
              className="rounded-xl p-2 text-[#77776F] hover:bg-[#F3F3EF]"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-6 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selected.status} />
              <span className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${SEVERITY_STYLES[selected.severity] ?? "bg-gray-100 text-gray-700"}`}>
                {formatLabel(selected.severity)} severity
              </span>
              <span className="rounded-lg bg-[#F0F0EC] px-2.5 py-1.5 text-[10px] font-bold text-[#55554E]">
                {formatLabel(selected.category)}
              </span>
            </div>

            <div>
              <h3 className="text-xl font-extrabold leading-snug text-[#171717]">
                {selected.title}
              </h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#62625A]">
                {selected.description}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-white p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF4D2] text-[#99730C]">
                  <UserRound size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-bold tracking-wide text-[#999990]">
                    REPORTED BY
                  </p>
                  <p className="mt-1 truncate text-xs font-bold text-[#171717]">
                    {selected.resident.full_name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-white p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0F0EC] text-[#55554E]">
                  <CalendarDays size={18} />
                </div>
                <div>
                  <p className="text-[9px] font-bold tracking-wide text-[#999990]">
                    DATE SUBMITTED
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#171717]">
                    {formatDate(selected.created_at)}
                  </p>
                </div>
              </div>
            </div>

            <section>
              <h3 className="flex items-center gap-2 text-xs font-extrabold text-[#171717]">
                <MapPin size={16} className="text-[#A17B14]" />
                Report location
              </h3>

              <div className="mt-3 rounded-xl bg-white p-4">
                <p className="text-xs font-semibold text-[#33332D]">
                  {selected.location_text || "No location description provided"}
                </p>
                {selected.latitude !== null && selected.longitude !== null && (
                  <p className="mt-2 break-all text-[10px] text-[#85857D]">
                    {selected.latitude}, {selected.longitude}
                  </p>
                )}
                {selected.latitude !== null && selected.longitude !== null && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${selected.latitude}&mlon=${selected.longitude}#map=17/${selected.latitude}/${selected.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-[11px] font-bold text-[#99730C] hover:underline"
                  >
                    Open location map <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-extrabold text-[#171717]">
                  <ImageIcon size={16} className="text-[#A17B14]" />
                  Uploaded photographs
                </h3>
                <span className="text-[10px] text-[#85857D]">
                  {selected.media.length} attachments
                </span>
              </div>

              {selected.media.length ? (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selected.media.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      disabled={!item.url}
                      onClick={() => item.url && setPreviewImage(item.url)}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#EAEAE3] bg-white text-left disabled:cursor-not-allowed"
                    >
                      {item.url ? (
                        <>
                          <img
                            src={item.url}
                            alt="Resident report evidence"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white transition group-hover:bg-black/30">
                            <ZoomIn size={22} className="opacity-0 group-hover:opacity-100" />
                          </span>
                        </>
                      ) : (
                        <span className="flex h-full flex-col items-center justify-center gap-2 text-[#999990]">
                          <ImageIcon size={22} />
                          <span className="text-[10px]">Image unavailable</span>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-[#DCDCD4] bg-white p-7 text-center">
                  <ImageIcon size={22} className="mx-auto text-[#B0B0A7]" />
                  <p className="mt-2 text-xs font-semibold text-[#77776F]">
                    No photographs attached
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#EADFB9] bg-[#FFF9E9] p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-[#A17B14]" />
                <h3 className="text-xs font-extrabold text-[#171717]">
                  AI assessment
                </h3>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white p-3">
                  <p className="text-[9px] font-bold text-[#999990]">
                    SUGGESTED CATEGORY
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#171717]">
                    {formatLabel(selected.ai_suggested_category)}
                  </p>
                </div>

                <div className="rounded-xl bg-white p-3">
                  <p className="text-[9px] font-bold text-[#999990]">
                    SUGGESTED SEVERITY
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#171717]">
                    {formatLabel(selected.ai_suggested_severity)}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-white p-3">
                <p className="mb-2 text-[9px] font-bold text-[#999990]">
                  AI CONFIDENCE
                </p>
                <Confidence value={selected.ai_confidence} />
              </div>

              {aiText.length > 0 && (
                <div className="mt-4 space-y-3">
                  <p className="text-[9px] font-bold tracking-wide text-[#99730C]">
                    AI OBSERVATIONS AND RECOMMENDATIONS
                  </p>
                  {aiText.map((item, index) => (
                    <p
                      key={`${index}-${item.slice(0, 20)}`}
                      className="rounded-xl bg-white p-3 text-xs leading-6 text-[#55554E]"
                    >
                      {item}
                    </p>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap justify-between gap-2 text-[9px] text-[#85857D]">
                <span>Model: {selected.ai_model || "Not recorded"}</span>
                <span>
                  {selected.ai_analyzed_at
                    ? formatDate(selected.ai_analyzed_at)
                    : "Analysis date unavailable"}
                </span>
              </div>
            </section>

            <section>
              <h3 className="flex items-center gap-2 text-xs font-extrabold text-[#171717]">
                <History size={16} className="text-[#A17B14]" />
                Status history
              </h3>

              {selected.history.length ? (
                <div className="mt-4 space-y-4">
                  {selected.history.map((item, index) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#D6A817]" />
                        {index < selected.history.length - 1 && (
                          <span className="mt-1 min-h-8 w-px flex-1 bg-[#E5E5DD]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 pb-2">
                        <p className="text-xs font-bold text-[#171717]">
                          {formatLabel(item.old_status)}{" "}
                          <span className="font-normal text-[#999990]">
                            to
                          </span>{" "}
                          {formatLabel(item.new_status)}
                        </p>
                        <p className="mt-1 text-[10px] text-[#85857D]">
                          {formatDate(item.created_at)}
                        </p>
                        {item.note && (
                          <p className="mt-2 rounded-lg bg-white p-3 text-xs leading-5 text-[#55554E]">
                            {item.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-white p-4 text-xs text-[#85857D]">
                  No status history is available.
                </p>
              )}
            </section>

            <div className="flex flex-col gap-3 border-t border-[#EAEAE3] pt-5 sm:flex-row">
              <button
                type="button"
                onClick={() => openStatusEditor(selected)}
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition hover:bg-[#333333]"
              >
                <ShieldCheck size={16} />
                Update report status
              </button>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="min-h-12 rounded-xl border border-[#E5E5DD] bg-white px-5 text-xs font-bold text-[#55554E] hover:bg-[#F5F5F1]"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {editing && (
        <Modal onClose={() => !saving && setEditing(null)}>
          <div className="flex items-center justify-between border-b border-[#EAEAE3] bg-white px-5 py-4">
            <div>
              <p className="text-[9px] font-bold tracking-[1.7px] text-[#99730C]">
                REPORT WORKFLOW
              </p>
              <h2 className="mt-1 text-base font-extrabold text-[#171717]">
                Update report status
              </h2>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => setEditing(null)}
              aria-label="Close status modal"
              className="rounded-xl p-2 text-[#77776F] hover:bg-[#F3F3EF]"
            >
              <X size={19} />
            </button>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div className="rounded-xl bg-white p-4">
              <p className="text-[9px] font-bold tracking-wide text-[#999990]">
                SELECTED REPORT
              </p>
              <p className="mt-2 text-sm font-bold text-[#171717]">
                {editing.title}
              </p>
              <div className="mt-3">
                <StatusBadge status={editing.status} />
              </div>
            </div>

            <div>
              <label
                htmlFor="new-report-status"
                className="mb-2 block text-xs font-bold text-[#34342F]"
              >
                New report status
              </label>

              <select
                id="new-report-status"
                value={newStatus}
                onChange={(event) =>
                  setNewStatus(event.target.value as ReportStatus)
                }
                className="h-12 w-full rounded-xl border border-[#E5E5DD] bg-white px-4 text-sm text-[#171717] outline-none focus:border-[#D6A817]"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-report-note"
                className="mb-2 block text-xs font-bold text-[#34342F]"
              >
                Administrative note
                {(newStatus === "resolved" || newStatus === "rejected") && (
                  <span className="ml-1 text-red-600">Required</span>
                )}
              </label>

              <textarea
                id="admin-report-note"
                rows={4}
                maxLength={1000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={
                  newStatus === "resolved"
                    ? "Explain the action taken to resolve this concern..."
                    : newStatus === "rejected"
                      ? "Explain why this report is being rejected..."
                      : "Add an update or explanation for this status change..."
                }
                className="w-full resize-y rounded-xl border border-[#E5E5DD] bg-white p-4 text-xs leading-6 text-[#171717] outline-none placeholder:text-[#AAA99F] focus:border-[#D6A817]"
              />
              <p className="mt-1 text-right text-[10px] text-[#999990]">
                {note.length}/1000
              </p>
            </div>

            <div className="rounded-xl bg-[#FFF9E9] p-3">
              <p className="text-[10px] leading-5 text-[#92700D]">
                This update will be recorded in the report&apos;s status history.
                The resident&apos;s report details will remain unchanged.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditing(null)}
                className="min-h-11 flex-1 rounded-xl border border-[#E5E5DD] bg-white px-4 text-xs font-bold text-[#55554E] hover:bg-[#F5F5F1] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving || newStatus === editing.status}
                onClick={saveStatus}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#171717] px-4 text-xs font-bold text-white hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                {saving ? "Saving..." : "Save status"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {previewImage && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewImage(null)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 rounded-xl bg-white/10 p-3 text-white hover:bg-white/20"
          >
            <X size={22} />
          </button>
          <img
            src={previewImage}
            alt="Full-size report evidence"
            className="max-h-[85dvh] max-w-full rounded-xl object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
