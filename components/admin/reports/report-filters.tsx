
"use client";

interface ReportFiltersProps {
  search: string;
  status: string;
  category: string;
  severity: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSeverityChange: (value: string) => void;
  onReset: () => void;
}

const selectClass =
  "h-11 w-full rounded-xl border border-[#EAEAE3] bg-white px-3 text-xs font-medium text-[#45453F] outline-none transition focus:border-[#D6A817] focus:ring-2 focus:ring-[#F2C230]/20";

export default function ReportFilters({
  search,
  status,
  category,
  severity,
  onSearchChange,
  onStatusChange,
  onCategoryChange,
  onSeverityChange,
  onReset,
}: ReportFiltersProps) {
  const hasFilters = Boolean(search || status || category || severity);

  return (
    <div className="space-y-4">
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#999990]"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>

        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by report title, description, or location..."
          className="h-12 w-full rounded-xl border border-[#EAEAE3] bg-white pl-11 pr-4 text-sm text-[#171717] outline-none transition placeholder:text-[#AAA99F] focus:border-[#D6A817] focus:ring-2 focus:ring-[#F2C230]/20"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className={selectClass}
        >
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under review</option>
          <option value="verified">Verified</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          className={selectClass}
        >
          <option value="">All categories</option>
          <option value="road_damage">Road damage</option>
          <option value="broken_streetlight">Broken streetlight</option>
          <option value="flooding_drainage">Flooding and drainage</option>
          <option value="damaged_sidewalk">Damaged sidewalk</option>
          <option value="damaged_public_facility">
            Damaged public facility
          </option>
          <option value="other">Other</option>
        </select>

        <select
          aria-label="Filter by severity"
          value={severity}
          onChange={(event) => onSeverityChange(event.target.value)}
          className={selectClass}
        >
          <option value="">All severities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasFilters}
          className="h-11 rounded-xl border border-[#EAEAE3] bg-white px-4 text-xs font-bold text-[#55554E] transition hover:bg-[#F7F7F3] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reset filters
        </button>
      </div>
    </div>
  );
}
