
import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardList,
  MapPin,
} from "lucide-react";
import ReportDate from "@/components/dashboard/report-date";

export interface AdminReport {
  id: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  location_text: string | null;
  created_at: string;
}

interface AdminReportTableProps {
  reports: AdminReport[];
}

const statusStyles: Record<string, string> = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  verified: "bg-violet-50 text-violet-700",
  in_progress: "bg-orange-50 text-orange-700",
  resolved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

const severityStyles: Record<string, string> = {
  low: "text-emerald-700",
  medium: "text-amber-700",
  high: "text-orange-700",
  critical: "text-red-700",
};

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

export default function AdminReportTable({
  reports,
}: AdminReportTableProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#EAEAE3] bg-white">
      <div className="flex items-center justify-between border-b border-[#EEEEEA] px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-sm font-extrabold text-[#171717]">
            Recent reports
          </h2>
          <p className="mt-1 text-xs text-[#85857D]">
            Latest community infrastructure submissions
          </p>
        </div>

        <Link
          href="/admin/reports"
          className="flex items-center gap-1 text-xs font-bold text-[#92700D] transition-colors hover:text-[#171717]"
        >
          View all
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F5F1] text-[#85857D]">
            <ClipboardList size={22} />
          </div>
          <p className="mt-4 text-sm font-bold text-[#171717]">
            No reports yet
          </p>
          <p className="mt-1 text-xs text-[#85857D]">
            Community submissions will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-[#EEEEEA] bg-[#FAFAF8]">
                <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-[#92928A]">
                  Report
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-[#92928A]">
                  Severity
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-[#92928A]">
                  Status
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-[#92928A]">
                  Submitted
                </th>
                <th className="px-6 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-[#92928A]">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0F0EB]">
              {reports.map((report) => (
                <tr
                  key={report.id}
                  className="transition-colors hover:bg-[#FCFCFA]"
                >
                  <td className="px-6 py-4">
                    <p className="max-w-[240px] truncate text-xs font-bold text-[#171717]">
                      {report.title}
                    </p>
                    <p className="mt-1 text-[10px] capitalize text-[#85857D]">
                      {formatLabel(report.category)}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-[#92928A]">
                      <MapPin size={11} />
                      {report.location_text || "Location not provided"}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`text-xs font-bold capitalize ${
                        severityStyles[report.severity] || "text-[#77776F]"
                      }`}
                    >
                      {report.severity}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
                        statusStyles[report.status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {formatLabel(report.status)}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-xs text-[#77776F]">
                    <ReportDate date={report.created_at} />
                  </td>

                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/reports?report=${report.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EAEAE3] px-3 py-2 text-[10px] font-bold text-[#55554F] transition-colors hover:border-[#D6A817] hover:bg-[#FFF9E9] hover:text-[#92700D]"
                    >
                      Review
                      <ArrowUpRight size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
