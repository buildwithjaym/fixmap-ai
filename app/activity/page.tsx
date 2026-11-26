
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  MessageSquareText,
  Plus,
  ShieldCheck,
  CircleDot,
  AlertCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import DashboardNav from "@/components/dashboard/dashboard-nav";
import ReportDate from "@/components/dashboard/report-date";

interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  location_text: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

interface StatusHistory {
  id: string;
  report_id: string;
  old_status: string | null;
  new_status: string;
  changed_by: string | null;
  note: string | null;
  created_at: string;
}

interface ReportMedia {
  id: string;
  report_id: string;
}

const statusStyles: Record<string, string> = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  verified: "bg-violet-50 text-violet-700",
  in_progress: "bg-orange-50 text-orange-700",
  resolved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

const statusDescriptions: Record<string, string> = {
  submitted: "Your report has been successfully submitted.",
  under_review: "Your report is waiting for assessment.",
  verified: "Your reported concern has been verified.",
  in_progress: "Action is being taken on your report.",
  resolved: "The reported concern has been resolved.",
  rejected: "Your report was not approved.",
};

const categoryLabels: Record<string, string> = {
  road_damage: "Road damage",
  broken_streetlight: "Broken streetlight",
  flooding_drainage: "Flooding and drainage",
  damaged_sidewalk: "Damaged sidewalk",
  damaged_public_facility: "Damaged public facility",
  other: "Other concern",
};

const severityStyles: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-orange-50 text-orange-700",
  critical: "bg-red-50 text-red-700",
};

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function ActivityLoading() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-32 pt-8 sm:px-8 md:pb-12 xl:px-12">
      <div className="animate-pulse">
        <div className="h-3 w-40 rounded bg-[#E8E8E1]" />
        <div className="mt-5 h-10 w-64 rounded-lg bg-[#E8E8E1]" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-[#E8E8E1]" />

        <div className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-28 rounded-[20px] bg-[#E8E8E1]" />
          ))}
        </div>

        <div className="mt-9 h-64 rounded-[24px] bg-[#E8E8E1]" />
      </div>
    </main>
  );
}

export default function ActivityPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <DashboardNav />

      <Suspense fallback={<ActivityLoading />}>
        <ActivityContent />
      </Suspense>
    </div>
  );
}

async function ActivityContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: reportData, error: reportError } = await supabase
    .from("reports")
    .select(
      "id, title, description, category, severity, status, location_text, created_at, updated_at, resolved_at"
    )
    .eq("reporter_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const reports = (reportData ?? []) as Report[];

  let history: StatusHistory[] = [];
  let media: ReportMedia[] = [];

  if (reports.length > 0) {
    const reportIds = reports.map((report) => report.id);

    const [historyResult, mediaResult] = await Promise.all([
      supabase
        .from("report_status_history")
        .select(
          "id, report_id, old_status, new_status, changed_by, note, created_at"
        )
        .in("report_id", reportIds)
        .order("created_at", { ascending: false }),

      supabase
        .from("report_media")
        .select("id, report_id")
        .in("report_id", reportIds),
    ]);

    history = (historyResult.data ?? []) as StatusHistory[];
    media = (mediaResult.data ?? []) as ReportMedia[];
  }

  const counts = {
    total: reports.length,
    submitted: reports.filter((r) => r.status === "submitted").length,
    reviewing: reports.filter(
      (r) => r.status === "under_review"
    ).length,
    progress: reports.filter(
      (r) => r.status === "in_progress"
    ).length,
    resolved: reports.filter(
      (r) => r.status === "resolved"
    ).length,
  };

  const mediaCounts = new Map<string, number>();

  media.forEach((item) => {
    mediaCounts.set(
      item.report_id,
      (mediaCounts.get(item.report_id) ?? 0) + 1
    );
  });

  const historyByReport = new Map<string, StatusHistory[]>();

  history.forEach((item) => {
    const existing = historyByReport.get(item.report_id) ?? [];
    existing.push(item);
    historyByReport.set(item.report_id, existing);
  });

  const statistics = [
    {
      label: "Total reports",
      value: counts.total,
      icon: FileText,
      color: "bg-[#FFF4D2] text-[#99730C]",
    },
    {
      label: "Under review",
      value: counts.reviewing,
      icon: Clock3,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "In progress",
      value: counts.progress,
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
    <main className="mx-auto max-w-[1440px] px-5 pb-32 pt-8 sm:px-8 md:pb-12 md:pt-10 xl:px-12">

      {/* Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
            <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
              YOUR REPORT HISTORY
            </p>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
            Activity.
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#85857D]">
            Keep track of your submitted concerns, monitor their
            progress, and stay informed about every status update.
          </p>
        </div>

        <Link
          href="/report"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#171717] px-5 py-3 text-xs font-bold !text-white transition-all hover:bg-[#333]"
        >
          <Plus size={16} className="text-white" />
          <span className="text-white">Create a report</span>
        </Link>
      </section>

      {/* Statistics */}
      <section className="mt-9 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-[20px] border border-[#E9E9E1] bg-white p-4 sm:p-5"
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon size={19} />
              </span>

              <p className="mt-4 text-3xl font-extrabold tracking-tight text-[#171717]">
                {item.value}
              </p>

              <p className="mt-1 text-xs font-medium text-[#85857D]">
                {item.label}
              </p>
            </div>
          );
        })}
      </section>

      {/* Report Overview */}
      <section className="mt-9 rounded-[24px] border border-[#E9E9E1] bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
              REPORT OVERVIEW
            </p>

            <h2 className="mt-2 text-lg font-bold text-[#171717]">
              Your submission progress
            </h2>
          </div>

          <ShieldCheck size={23} className="text-[#B28A12]" />
        </div>

        {counts.total > 0 ? (
          <div className="mt-6">
            <div className="flex h-3 overflow-hidden rounded-full bg-[#F0F0EA]">
              {[
                { value: counts.submitted, color: "bg-blue-500" },
                { value: counts.reviewing, color: "bg-amber-400" },
                {
                  value: reports.filter((r) => r.status === "verified").length,
                  color: "bg-violet-500",
                },
                { value: counts.progress, color: "bg-orange-500" },
                { value: counts.resolved, color: "bg-emerald-500" },
                {
                  value: reports.filter((r) => r.status === "rejected").length,
                  color: "bg-red-500",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className={`${item.color} transition-all`}
                  style={{
                    width: `${(item.value / counts.total) * 100}%`,
                  }}
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: "Submitted", value: counts.submitted, color: "bg-blue-500" },
                { label: "Under review", value: counts.reviewing, color: "bg-amber-400" },
                {
                  label: "Verified",
                  value: reports.filter((r) => r.status === "verified").length,
                  color: "bg-violet-500",
                },
                { label: "In progress", value: counts.progress, color: "bg-orange-500" },
                { label: "Resolved", value: counts.resolved, color: "bg-emerald-500" },
                {
                  label: "Rejected",
                  value: reports.filter((r) => r.status === "rejected").length,
                  color: "bg-red-500",
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} />
                  <div>
                    <p className="text-sm font-bold text-[#171717]">
                      {item.value}
                    </p>
                    <p className="text-[10px] text-[#85857D]">
                      {item.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-5 text-sm text-[#85857D]">
            Your report progress will appear here after your first submission.
          </p>
        )}
      </section>

      {/* Reports List */}
      <section className="mt-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
              SUBMISSION HISTORY
            </p>

            <h2 className="mt-2 text-xl font-bold text-[#171717]">
              Your reports
            </h2>

            <p className="mt-1 text-xs text-[#85857D]">
              {counts.total} {counts.total === 1 ? "report" : "reports"} found
            </p>
          </div>
        </div>

        {reportError ? (
          <div className="mt-5 rounded-[20px] border border-red-200 bg-red-50 p-5">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle size={18} />
              <p className="text-sm font-bold">
                Unable to load your reports
              </p>
            </div>

            <p className="mt-2 text-xs text-red-600">
              {reportError.message}
            </p>
          </div>
        ) : reports.length === 0 ? (
          <div className="mt-5 flex flex-col items-center rounded-[24px] border border-[#E9E9E1] bg-white px-5 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F7F3] text-[#A19F92]">
              <FileText size={27} strokeWidth={1.6} />
            </span>

            <h3 className="mt-5 text-base font-bold text-[#171717]">
              No activity yet
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-6 text-[#929289]">
              You haven't submitted any infrastructure reports.
              When you submit a concern, its progress and updates
              will appear here.
            </p>

            <Link
              href="/report"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#171717] px-6 py-3 text-xs font-bold !text-white transition-colors hover:bg-[#333]"
            >
              <Plus size={15} className="text-white" />
              <span className="text-white">Submit your first report</span>
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {reports.map((report) => {
              const reportHistory =
                historyByReport.get(report.id) ?? [];

              const mediaCount = mediaCounts.get(report.id) ?? 0;

              return (
                <article
                  key={report.id}
                  className="overflow-hidden rounded-[22px] border border-[#E9E9E1] bg-white transition-all hover:border-[#DED8C4] hover:shadow-sm"
                >
                  <div className="p-5 sm:p-7">
                    {/* Report heading */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#99730C]">
                          <FileText size={20} />
                        </span>

                        <div className="min-w-0">
                          <h3 className="break-words text-sm font-bold text-[#171717] sm:text-base">
                            {report.title}
                          </h3>

                          <p className="mt-1 text-xs text-[#85857D]">
                            {categoryLabels[report.category] ?? "Other concern"}
                            {" · "}
                            <ReportDate date={report.created_at} />
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${
                          statusStyles[report.status] ??
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {formatStatus(report.status)}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="mt-5 line-clamp-3 text-sm leading-6 text-[#77776F]">
                      {report.description}
                    </p>

                    {/* Report details */}
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-[#EEEEEA] pb-5">
                      <span className="flex items-center gap-1.5 text-[11px] text-[#85857D]">
                        <AlertCircle size={14} />
                        <span className="capitalize">
                          {report.severity} severity
                        </span>
                      </span>

                      {report.location_text && (
                        <span className="flex max-w-full items-center gap-1.5 text-[11px] text-[#85857D]">
                          <MapPin size={14} />
                          <span className="truncate">
                            {report.location_text}
                          </span>
                        </span>
                      )}

                      <span className="flex items-center gap-1.5 text-[11px] text-[#85857D]">
                        <Camera size={14} />
                        {mediaCount} {mediaCount === 1 ? "photo" : "photos"}
                      </span>
                    </div>

                    {/* Current status */}
                    <div className="mt-5 rounded-xl bg-[#FAFAF7] p-4">
                      <div className="flex items-center gap-2">
                        <CircleDot size={15} className="text-[#B28A12]" />
                        <p className="text-xs font-bold capitalize text-[#35352F]">
                          Current status: {formatStatus(report.status)}
                        </p>
                      </div>

                      <p className="mt-2 pl-6 text-xs leading-5 text-[#85857D]">
                        {statusDescriptions[report.status] ??
                          "Your report status has been updated."}
                      </p>

                      {report.resolved_at && (
                        <p className="mt-2 pl-6 text-[11px] text-emerald-700">
                          Resolved on:{" "}
                          <ReportDate date={report.resolved_at} />
                        </p>
                      )}
                    </div>

                    {/* Status history */}
                    <div className="mt-6">
                      <div className="flex items-center gap-2">
                        <Activity size={16} className="text-[#99730C]" />

                        <h4 className="text-xs font-bold text-[#171717]">
                          Status history
                        </h4>
                      </div>

                      {reportHistory.length > 0 ? (
                        <div className="ml-1 mt-5 border-l border-[#E8E5D9] pl-5">
                          {reportHistory.map((event) => (
                            <div
                              key={event.id}
                              className="relative pb-5 last:pb-0"
                            >
                              <span className="absolute -left-[25px] top-1 flex h-3 w-3 items-center justify-center rounded-full border-2 border-[#D6A817] bg-white" />

                              <p className="text-xs font-bold capitalize text-[#35352F]">
                                {formatStatus(event.new_status)}
                              </p>

                              <p className="mt-1 text-[10px] text-[#929289]">
                                <ReportDate date={event.created_at} />
                              </p>

                              {event.note && (
                                <div className="mt-2 flex items-start gap-2 rounded-lg bg-[#FAFAF7] p-3">
                                  <MessageSquareText
                                    size={14}
                                    className="mt-0.5 shrink-0 text-[#A17D14]"
                                  />

                                  <p className="text-xs leading-5 text-[#77776F]">
                                    {event.note}
                                  </p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-3 text-xs leading-5 text-[#929289]">
                          No additional status updates have been recorded.
                          Your initial report status is{" "}
                          <span className="font-semibold capitalize">
                            {formatStatus(report.status)}
                          </span>.
                        </p>
                      )}
                    </div>

                    {/* Latest update */}
                    <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[#EEEEEA] pt-5 sm:flex-row sm:items-center">
                      <p className="text-[10px] text-[#929289]">
                        Last updated:{" "}
                        <ReportDate date={report.updated_at} />
                      </p>

                      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#99730C]">
                        <ShieldCheck size={14} />
                        Report activity
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom information */}
      <section className="mt-9 rounded-[22px] border border-[#E8E5D9] bg-[#FFF9E9] p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2C230] text-[#171717]">
            <ShieldCheck size={20} />
          </span>

          <div>
            <h3 className="text-sm font-bold text-[#171717]">
              Stay informed about your reports.
            </h3>

            <p className="mt-2 text-xs leading-6 text-[#85857D]">
              Your activity page reflects the latest information
              recorded in FixMap. Status changes and administrator
              notes will appear here when they are saved.
            </p>

            <Link
              href="/map"
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#92700D] hover:text-[#171717]"
            >
              Explore community map
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="mt-10 border-t border-[#E7E7DF] pt-6 text-center">
        <p className="text-[11px] text-[#A2A197]">
          FixMap · See it. Report it. Fix it.
        </p>
      </footer>
    </main>
  );
}
