
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Activity,
  Camera,
  CheckCircle2,
  Clock3,
  Construction,
  FileText,
  Lightbulb,
  MapPin,
  MapPinned,
  Plus,
  ShieldCheck,
  Waves,
  ClipboardList,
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
  created_at: string;
  location_text: string | null;
}

interface ReportSummary {
  total_reports: number;
  submitted: number;
  under_review: number;
  verified: number;
  in_progress: number;
  resolved: number;
  rejected: number;
}

const issueTypes = [
  {
    label: "Road damage",
    description: "Potholes and damaged roads",
    icon: Construction,
  },
  {
    label: "Streetlights",
    description: "Broken or faulty lighting",
    icon: Lightbulb,
  },
  {
    label: "Flooding",
    description: "Drainage and water issues",
    icon: Waves,
  },
];

const statusStyles: Record<string, string> = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  verified: "bg-violet-50 text-violet-700",
  in_progress: "bg-orange-50 text-orange-700",
  resolved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

const categoryLabels: Record<string, string> = {
  road_damage: "Road damage",
  broken_streetlight: "Streetlight",
  flooding_drainage: "Flooding and drainage",
  damaged_sidewalk: "Damaged sidewalk",
  damaged_public_facility: "Public facility",
  other: "Other",
};

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function DashboardLoading() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-32 pt-8 sm:px-8 md:pb-12 md:pt-10 xl:px-12">
      <div className="animate-pulse">
        <div className="h-3 w-40 rounded bg-[#E8E8E1]" />
        <div className="mt-5 h-10 w-64 rounded-lg bg-[#E8E8E1]" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-[#E8E8E1]" />

        <div className="mt-9 h-64 rounded-[28px] bg-[#F2E8C7]" />

        <div className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 rounded-[20px] bg-[#E8E8E1]"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <DashboardNav />

      <Suspense fallback={<DashboardLoading />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const [profileResult, reportsResult, summaryResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle(),

      supabase.rpc("get_my_reports", {
        p_limit: 5,
        p_offset: 0,
      }),

      supabase.rpc("get_my_report_summary"),
    ]);

  const profile = profileResult.data;

  const fullName =
    profile?.full_name?.trim() ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "there";

  const firstName = fullName.split(/\s+/)[0];

  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part: string) => part[0])
    .join("")
    .toUpperCase();

  const reports = (reportsResult.data ?? []) as Report[];

  const summaryRows =
    summaryResult.data as ReportSummary[] | null;

  const summary = summaryRows?.[0] ?? {
    total_reports: 0,
    submitted: 0,
    under_review: 0,
    verified: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  };

  const statistics = [
    {
      label: "Total reports",
      value: summary.total_reports,
      icon: FileText,
      color: "bg-[#FFF4D2] text-[#99730C]",
    },
    {
      label: "Under review",
      value: summary.under_review,
      icon: Clock3,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "In progress",
      value: summary.in_progress,
      icon: Activity,
      color: "bg-orange-50 text-orange-700",
    },
    {
      label: "Resolved",
      value: summary.resolved,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  const progressItems = [
    {
      label: "Submitted",
      value: summary.submitted,
      color: "bg-blue-500",
    },
    {
      label: "Under review",
      value: summary.under_review,
      color: "bg-amber-400",
    },
    {
      label: "Verified",
      value: summary.verified,
      color: "bg-violet-500",
    },
    {
      label: "In progress",
      value: summary.in_progress,
      color: "bg-orange-500",
    },
    {
      label: "Resolved",
      value: summary.resolved,
      color: "bg-emerald-500",
    },
    {
      label: "Rejected",
      value: summary.rejected,
      color: "bg-red-500",
    },
  ];

  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-32 pt-8 sm:px-8 md:pb-12 md:pt-10 xl:px-12">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
            <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
              YOUR COMMUNITY DASHBOARD
            </p>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-[38px]">
            Hello, {firstName}.
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#85857D]">
            Here's what's happening with your community reports.
          </p>
        </div>

        <Link
          href="/profile"
          className="flex w-fit items-center gap-3 rounded-full border border-[#E8E8E1] bg-white py-2 pl-2 pr-5 transition-colors hover:border-[#D6A817]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2C230] text-sm font-extrabold text-[#171717]">
            {initials}
          </span>

          <span>
            <span className="block max-w-[160px] truncate text-sm font-bold text-[#171717]">
              {fullName}
            </span>
            <span className="block text-[11px] text-[#85857D]">
              View profile
            </span>
          </span>

          <ArrowUpRight size={15} className="text-[#85857D]" />
        </Link>
      </section>

      {/* Main Reporting Banner */}
      <section className="relative mt-9 overflow-hidden rounded-[28px] bg-[#F2C230] p-7 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -right-20 -top-36 h-80 w-80 rounded-full border-[55px] border-black/[0.045]" />

        <div className="pointer-events-none absolute -bottom-36 right-[30%] h-72 w-72 rounded-full border-[45px] border-black/[0.035]" />

        <div className="relative z-10 max-w-[620px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/25 px-3 py-1.5 text-[10px] font-bold tracking-[1.5px] text-[#5B470E]">
            <MapPin size={13} />
            MAKE YOUR COMMUNITY VISIBLE
          </span>

          <h2 className="mt-6 max-w-[550px] text-3xl font-extrabold leading-tight tracking-[-1.5px] text-[#171717] sm:text-4xl lg:text-[48px]">
            See something that needs fixing?
          </h2>

          <p className="mt-4 max-w-lg text-sm leading-7 text-[#594A1E] sm:text-base">
            Document infrastructure problems, upload evidence,
            and help your community keep track of what needs attention.
          </p>

          <Link
            href="/report"
            className="group mt-7 inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-[#171717] px-7 py-3.5 text-sm font-bold !text-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:bg-[#303030] hover:shadow-lg"
          >
            <Plus size={19} className="text-white" />
            <span className="text-white">Create a report</span>
            <ArrowRight
              size={17}
              className="text-white transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        <div className="pointer-events-none absolute bottom-8 right-12 hidden h-44 w-44 items-center justify-center rounded-full border border-black/10 lg:flex">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[#171717] text-[#F2C230] shadow-xl">
            <MapPinned size={54} strokeWidth={1.4} />
          </div>
        </div>
      </section>

      {/* Report Statistics */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
              REPORT OVERVIEW
            </p>

            <h2 className="mt-2 text-xl font-bold tracking-tight text-[#171717] sm:text-2xl">
              Your report statistics
            </h2>
          </div>

          <span className="hidden text-[11px] text-[#929289] sm:block">
            Updated from your account
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-[20px] border border-[#E9E9E1] bg-white p-4 transition-all hover:-translate-y-1 hover:shadow-sm sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={19} />
                  </span>

                  <span className="text-[10px] font-medium text-[#AAA99F]">
                    Reports
                  </span>
                </div>

                <p className="mt-5 text-3xl font-extrabold tracking-tight text-[#171717]">
                  {Number(item.value)}
                </p>

                <p className="mt-1 text-xs font-medium text-[#85857D]">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Report Progress */}
      <section className="mt-9 rounded-[22px] border border-[#E9E9E1] bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
              REPORT PROGRESS
            </p>

            <h2 className="mt-2 text-lg font-bold text-[#171717]">
              Where your reports stand
            </h2>
          </div>

          <span className="text-xs font-bold text-[#85857D]">
            {Number(summary.total_reports)} total
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
          {progressItems.map((item) => (
            <div key={item.label} className="flex items-center gap-2.5">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} />

              <div>
                <p className="text-lg font-bold tabular-nums text-[#171717]">
                  {Number(item.value)}
                </p>

                <p className="text-[10px] text-[#85857D]">
                  {item.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Access */}
      <section className="mt-11">
        <div>
          <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
            QUICK ACCESS
          </p>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-[#171717] sm:text-2xl">
            What would you like to do?
          </h2>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/report"
            className="group rounded-[22px] border border-[#E9E9E1] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#E7CB6A] hover:shadow-[0_12px_30px_rgba(0,0,0,0.045)]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3CF] text-[#99730C]">
              <Camera size={23} />
            </span>

            <h3 className="mt-5 font-bold text-[#171717]">
              Report a problem
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#85857D]">
              Upload photos and document an infrastructure concern.
            </p>

            <span className="mt-5 flex items-center gap-2 text-xs font-bold text-[#99730C]">
              Start reporting
              <ArrowUpRight size={15} />
            </span>
          </Link>

          <Link
            href="/map"
            className="group rounded-[22px] border border-[#E9E9E1] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#E7CB6A] hover:shadow-[0_12px_30px_rgba(0,0,0,0.045)]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F0E9] text-[#45453F]">
              <MapPinned size={23} />
            </span>

            <h3 className="mt-5 font-bold text-[#171717]">
              Explore the map
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#85857D]">
              Explore infrastructure concerns and their locations.
            </p>

            <span className="mt-5 flex items-center gap-2 text-xs font-bold text-[#99730C]">
              Open community map
              <ArrowUpRight size={15} />
            </span>
          </Link>

          <Link
            href="/activity"
            className="group rounded-[22px] border border-[#E9E9E1] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#E7CB6A] hover:shadow-[0_12px_30px_rgba(0,0,0,0.045)]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2EC] text-[#397B51]">
              <Activity size={23} />
            </span>

            <h3 className="mt-5 font-bold text-[#171717]">
              Track your reports
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#85857D]">
              Follow report updates and review submission history.
            </p>

            <span className="mt-5 flex items-center gap-2 text-xs font-bold text-[#99730C]">
              View activity
              <ArrowUpRight size={15} />
            </span>
          </Link>
        </div>
      </section>

      {/* Recent Reports */}
      <section className="mt-11 overflow-hidden rounded-[24px] border border-[#E9E9E1] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#EEEEEA] p-5 sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
              YOUR REPORT HISTORY
            </p>

            <h2 className="mt-2 text-xl font-bold text-[#171717]">
              Recent reports
            </h2>
          </div>

          <Link
            href="/activity"
            className="flex items-center gap-1 text-xs font-bold text-[#99730C] transition-colors hover:text-[#171717]"
          >
            View all reports
            <ArrowRight size={14} />
          </Link>
        </div>

        {reports.length > 0 ? (
          <div className="divide-y divide-[#EEEEEA]">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#FAFAF7] sm:flex-row sm:items-center sm:px-7"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#99730C]">
                    <Construction size={20} />
                  </span>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-[#171717]">
                      {report.title}
                    </h3>

                    <p className="mt-1 text-xs text-[#85857D]">
                      {categoryLabels[report.category] ?? "Other"} ·{" "}
                      <ReportDate date={report.created_at} />
                    </p>

                    {report.location_text && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#929289]">
                        <MapPin size={12} />

                        <span className="truncate">
                          {report.location_text}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span
                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${
                      statusStyles[report.status] ??
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {formatStatus(report.status)}
                  </span>

                  <span className="text-[10px] font-semibold uppercase text-[#929289]">
                    {report.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F7F3] text-[#A19F92]">
              <ClipboardList size={27} strokeWidth={1.6} />
            </span>

            <h3 className="mt-5 text-sm font-bold text-[#171717]">
              No reports yet
            </h3>

            <p className="mt-2 max-w-xs text-xs leading-6 text-[#929289]">
              Your submitted infrastructure reports will appear here.
              Start by documenting an issue in your community.
            </p>

            <Link
              href="/report"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-3 text-xs font-bold !text-white transition-colors hover:bg-[#333]"
            >
              <Plus size={15} className="text-white" />
              <span className="text-white">Submit your first report</span>
            </Link>
          </div>
        )}
      </section>

      {/* Reporting Guide */}
      <section className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[24px] border border-[#E9E9E1] bg-white p-6 sm:p-8">
          <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
            REPORTING GUIDE
          </p>

          <h2 className="mt-2 text-xl font-bold text-[#171717]">
            What can you report?
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {issueTypes.map((issue) => {
              const Icon = issue.icon;

              return (
                <div key={issue.label} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F5EF] text-[#77766C]">
                    <Icon size={19} />
                  </span>

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#252520]">
                      {issue.label}
                    </p>

                    <p className="mt-1 text-xs text-[#929289]">
                      {issue.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            href="/report"
            className="mt-7 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] text-xs font-bold !text-white transition-colors hover:bg-[#333]"
          >
            <span className="text-white">Report an infrastructure issue</span>
            <ArrowRight size={15} className="text-white" />
          </Link>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] border border-[#E8E5D9] bg-[#FFF9E9] p-6 sm:p-8">
          <div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2C230] text-[#171717]">
              <ShieldCheck size={21} />
            </span>

            <h2 className="mt-5 text-lg font-bold text-[#171717]">
              Every report makes a difference.
            </h2>

            <p className="mt-3 text-xs leading-6 text-[#85857D]">
              Help keep FixMap accurate by providing clear descriptions,
              genuine photographs, and precise locations.
            </p>
          </div>

          <Link
            href="/profile"
            className="mt-7 flex items-center gap-2 text-xs font-bold text-[#92700D] hover:text-[#171717]"
          >
            Manage your account
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-10 border-t border-[#E7E7DF] pt-6 text-center">
        <p className="text-[11px] text-[#A2A197]">
          FixMap · See it. Report it. Fix it.
        </p>
      </footer>
    </main>
  );
}
