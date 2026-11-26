"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Users,
  FileText,
  UserRound,
  X,
  CalendarDays,
  Activity,
  ArrowUpRight,
} from "lucide-react";

export interface ResidentRecord {
  id: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  report_count: number;
  latest_report_at: string | null;
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "R";
}

function ResidentAvatar({ name }: { name: string }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFF2C7] text-sm font-extrabold text-[#8E6C0D]">
      {getInitials(name)}
    </span>
  );
}

function ResidentDetailsModal({
  resident,
  onClose,
}: {
  resident: ResidentRecord;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="resident-modal-title"
        className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-[#EEEEEA] p-5 sm:p-6">
          <div>
            <p className="text-[10px] font-bold tracking-[1.5px] text-[#A17B12]">
              RESIDENT INFORMATION
            </p>

            <h2
              id="resident-modal-title"
              className="mt-2 text-xl font-extrabold text-[#171717]"
            >
              Resident details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close resident details"
            className="rounded-lg p-2 text-[#85857D] transition hover:bg-[#F5F5F1] hover:text-[#171717]"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <ResidentAvatar name={resident.full_name} />

            <div className="min-w-0">
              <h3 className="break-words text-base font-extrabold text-[#171717]">
                {resident.full_name}
              </h3>

              <p className="mt-1 text-xs text-[#85857D]">
                Registered resident
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] p-4">
              <div className="flex items-center gap-2 text-[#85857D]">
                <CalendarDays size={15} />
                <span className="text-[10px] font-bold">DATE JOINED</span>
              </div>

              <p className="mt-3 text-sm font-bold text-[#171717]">
                {formatDate(resident.created_at)}
              </p>
            </div>

            <div className="rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] p-4">
              <div className="flex items-center gap-2 text-[#85857D]">
                <FileText size={15} />
                <span className="text-[10px] font-bold">TOTAL REPORTS</span>
              </div>

              <p className="mt-3 text-sm font-bold text-[#171717]">
                {resident.report_count}
              </p>
            </div>

            <div className="rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] p-4 sm:col-span-2">
              <div className="flex items-center gap-2 text-[#85857D]">
                <Activity size={15} />
                <span className="text-[10px] font-bold">LATEST REPORT</span>
              </div>

              <p className="mt-3 text-sm font-bold text-[#171717]">
                {formatDate(resident.latest_report_at)}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#FFF9E9] p-4">
            <p className="text-xs leading-6 text-[#76612B]">
              Resident information is read-only in this section. Report
              submissions and their statuses can be reviewed in the Reports
              workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 flex h-11 w-full items-center justify-center rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition hover:bg-[#333333]"
          >
            Close details
          </button>
        </div>
      </section>
    </div>
  );
}

export default function ResidentsTable({
  residents,
}: {
  residents: ResidentRecord[];
}) {
  const [search, setSearch] = useState("");
  const [selectedResident, setSelectedResident] =
    useState<ResidentRecord | null>(null);

  const filteredResidents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return residents;

    return residents.filter(
      (resident) =>
        resident.full_name.toLowerCase().includes(query) ||
        resident.id.toLowerCase().includes(query)
    );
  }, [residents, search]);

  const activeReporters = residents.filter(
    (resident) => resident.report_count > 0
  ).length;

  const totalReports = residents.reduce(
    (total, resident) => total + resident.report_count,
    0
  );

  return (
    <>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#D6A817]" />

              <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
                FIXMAP ADMINISTRATION
              </p>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
              Residents.
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#85857D]">
              View registered community members and monitor their reporting
              activity.
            </p>
          </div>

          <span className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-[#EAEAE3] bg-white px-4 text-xs font-bold text-[#55554E]">
            <Users size={15} />
            {residents.length} registered residents
          </span>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-[#EAEAE3] bg-white p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#A17B12]">
              <Users size={19} />
            </span>

            <p className="mt-5 text-xs text-[#85857D]">Total residents</p>

            <p className="mt-1 text-3xl font-extrabold text-[#171717]">
              {residents.length}
            </p>

            <p className="mt-1 text-[10px] text-[#85857D]">
              Registered FixMap accounts with profiles
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAEAE3] bg-white p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF7EF] text-[#16834A]">
              <Activity size={19} />
            </span>

            <p className="mt-5 text-xs text-[#85857D]">Active reporters</p>

            <p className="mt-1 text-3xl font-extrabold text-[#171717]">
              {activeReporters}
            </p>

            <p className="mt-1 text-[10px] text-[#85857D]">
              Residents who submitted at least one report
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAEAE3] bg-white p-5 sm:col-span-2 xl:col-span-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#3568C8]">
              <FileText size={19} />
            </span>

            <p className="mt-5 text-xs text-[#85857D]">
              Total community reports
            </p>

            <p className="mt-1 text-3xl font-extrabold text-[#171717]">
              {totalReports}
            </p>

            <p className="mt-1 text-[10px] text-[#85857D]">
              Reports submitted by registered residents
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#EAEAE3] bg-white">
          <div className="border-b border-[#EEEEEA] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-extrabold text-[#171717]">
                  Registered residents
                </h2>

                <p className="mt-1 text-xs text-[#85857D]">
                  Search and review resident profiles and activity.
                </p>
              </div>

              <span className="w-fit rounded-lg bg-[#FFF4D2] px-3 py-2 text-[11px] font-bold text-[#92700D]">
                {filteredResidents.length} results
              </span>
            </div>

            <div className="relative mt-5 max-w-md">
              <Search
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#999990]"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search resident name or account ID..."
                aria-label="Search residents"
                className="h-11 w-full rounded-xl border border-[#EAEAE3] bg-[#FAFAF8] pl-11 pr-4 text-xs text-[#171717] outline-none transition placeholder:text-[#AAA99F] focus:border-[#D6A817] focus:bg-white focus:ring-2 focus:ring-[#F2C230]/15"
              />
            </div>
          </div>

          {filteredResidents.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <UserRound size={28} className="text-[#999990]" />

              <h3 className="mt-4 text-sm font-bold text-[#171717]">
                No residents found
              </h3>

              <p className="mt-2 text-xs text-[#85857D]">
                {residents.length === 0
                  ? "No resident profiles are available yet."
                  : "Try another name or account ID."}
              </p>

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-5 rounded-xl bg-[#171717] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#333333]"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="border-b border-[#EEEEEA] bg-[#FAFAF8]">
                      {[
                        "RESIDENT",
                        "DATE JOINED",
                        "TOTAL REPORTS",
                        "LATEST REPORT",
                        "ACTION",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-5 py-4 text-[10px] font-bold tracking-wider text-[#85857D]"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#EEEEEA]">
                    {filteredResidents.map((resident) => (
                      <tr
                        key={resident.id}
                        className="transition hover:bg-[#FCFCFA]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <ResidentAvatar name={resident.full_name} />

                            <div className="min-w-0">
                              <p className="max-w-[230px] truncate text-xs font-bold text-[#171717]">
                                {resident.full_name}
                              </p>

                              <p className="mt-1 max-w-[230px] truncate text-[10px] text-[#999990]">
                                ID: {resident.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-xs text-[#55554E]">
                          {formatDate(resident.created_at)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-[#F5F5F1] px-2.5 py-1 text-xs font-bold text-[#55554E]">
                            {resident.report_count}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-xs text-[#55554E]">
                          {formatDate(resident.latest_report_at)}
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedResident(resident)}
                            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#171717] px-3 text-[10px] font-bold text-white transition hover:bg-[#333333]"
                          >
                            View details
                            <ArrowUpRight size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-[#EEEEEA] md:hidden">
                {filteredResidents.map((resident) => (
                  <article key={resident.id} className="p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <ResidentAvatar name={resident.full_name} />

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-bold text-[#171717]">
                          {resident.full_name}
                        </h3>

                        <p className="mt-1 break-all text-[10px] text-[#999990]">
                          ID: {resident.id}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#FAFAF8] p-3">
                        <p className="text-[10px] text-[#85857D]">
                          Date joined
                        </p>

                        <p className="mt-1 text-xs font-bold text-[#171717]">
                          {formatDate(resident.created_at)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#FAFAF8] p-3">
                        <p className="text-[10px] text-[#85857D]">
                          Total reports
                        </p>

                        <p className="mt-1 text-xs font-bold text-[#171717]">
                          {resident.report_count}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedResident(resident)}
                      className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#171717] text-xs font-bold text-white transition hover:bg-[#333333]"
                    >
                      View resident details
                      <ArrowUpRight size={15} />
                    </button>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {selectedResident && (
        <ResidentDetailsModal
          resident={selectedResident}
          onClose={() => setSelectedResident(null)}
        />
      )}
    </>
  );
}