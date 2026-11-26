
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  ShieldAlert,
  ClipboardList,
  Construction,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import AdminStatCard from "@/components/admin/admin-stat-card";
import AdminReportTable, {
  type AdminReport,
} from "@/components/admin/admin-report-table";

export const metadata = {
  title: "Admin Overview | FixMap",
  description: "FixMap infrastructure administration dashboard.",
};

function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="h-24 animate-pulse rounded-2xl bg-white" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-2xl border border-[#EAEAE3] bg-white"
          />
        ))}
      </div>

      <div className="h-64 animate-pulse rounded-2xl bg-white" />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  // Wait for an incoming request before accessing request-dependent data.
  await connection();

  const supabase = await createClient();

  const [
    totalResult,
    submittedResult,
    reviewResult,
    verifiedResult,
    progressResult,
    resolvedResult,
    rejectedResult,
    reportsResult,
  ] = await Promise.all([
    supabase
      .from("reports")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "submitted"),

    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "under_review"),

    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "verified"),

    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "in_progress"),

    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "resolved"),

    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "rejected"),

    supabase
      .from("reports")
      .select(
        "id, title, category, severity, status, location_text, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const databaseError =
    totalResult.error ??
    submittedResult.error ??
    reviewResult.error ??
    verifiedResult.error ??
    progressResult.error ??
    resolvedResult.error ??
    rejectedResult.error ??
    reportsResult.error;

  const total = totalResult.count ?? 0;
  const submitted = submittedResult.count ?? 0;
  const underReview = reviewResult.count ?? 0;
  const verified = verifiedResult.count ?? 0;
  const inProgress = progressResult.count ?? 0;
  const resolved = resolvedResult.count ?? 0;
  const rejected = rejectedResult.count ?? 0;

  const reports: AdminReport[] = (reportsResult.data ?? []) as AdminReport[];

  const statistics = [
    {
      label: "Total reports",
      value: total,
      description: "All community submissions",
      icon: <FileText size={20} />,
      accent: "yellow" as const,
    },
    {
      label: "New submissions",
      value: submitted,
      description: "Waiting for initial review",
      icon: <Clock3 size={20} />,
      accent: "blue" as const,
    },
    {
      label: "Under review",
      value: underReview,
      description: "Currently being assessed",
      icon: <Activity size={20} />,
      accent: "violet" as const,
    },
    {
      label: "In progress",
      value: inProgress,
      description: "Work is underway",
      icon: <Construction size={20} />,
      accent: "orange" as const,
    },
    {
      label: "Resolved",
      value: resolved,
      description: "Successfully addressed",
      icon: <CheckCircle2 size={20} />,
      accent: "green" as const,
    },
    {
      label: "Rejected",
      value: rejected,
      description: "Reports not accepted",
      icon: <ShieldAlert size={20} />,
      accent: "red" as const,
    },
  ];

  const workflow = [
    { label: "Submitted", value: submitted, color: "bg-blue-500" },
    { label: "Under review", value: underReview, color: "bg-amber-400" },
    { label: "Verified", value: verified, color: "bg-violet-500" },
    { label: "In progress", value: inProgress, color: "bg-orange-500" },
    { label: "Resolved", value: resolved, color: "bg-emerald-500" },
    { label: "Rejected", value: rejected, color: "bg-red-500" },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
            <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
              FIXMAP ADMINISTRATION
            </p>
          </div>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
            Dashboard overview.
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#85857D]">
            Monitor infrastructure concerns and keep track of community
            reports and their progress.
          </p>
        </div>

        <Link
          href="/admin/reports"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold !text-white transition-colors hover:bg-[#333333]"
        >
          Manage reports
          <ArrowRight size={15} />
        </Link>
      </section>

      {databaseError ? (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <h3 className="text-sm font-bold text-red-700">
            Unable to load dashboard statistics
          </h3>

          <p className="mt-2 text-xs leading-6 text-red-600">
            {databaseError.message}
          </p>
        </section>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {statistics.map((item) => (
              <AdminStatCard
                key={item.label}
                label={item.label}
                value={item.value}
                description={item.description}
                icon={item.icon}
                accent={item.accent}
              />
            ))}
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl border border-[#EAEAE3] bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-[#171717]">
                    Report workflow
                  </h3>
                  <p className="mt-1 text-xs text-[#85857D]">
                    Current distribution by report status
                  </p>
                </div>

                <ClipboardList size={19} className="text-[#A17D14]" />
              </div>

              <div className="mt-7 flex h-3 overflow-hidden rounded-full bg-[#F0F0EB]">
                {workflow.map((item) => (
                  <div
                    key={item.label}
                    className={item.color}
                    style={{
                      width:
                        total > 0
                          ? `${(item.value / total) * 100}%`
                          : "0%",
                    }}
                  />
                ))}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                {workflow.map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`}
                    />

                    <div className="min-w-0">
                      <p className="text-[11px] text-[#85857D]">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-[#171717]">
                        {item.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#EAEAE3] bg-[#FFF9E9] p-5 sm:p-6">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2C230] text-[#171717]">
                  <ShieldAlert size={21} />
                </span>

                <h3 className="mt-5 text-lg font-extrabold text-[#171717]">
                  Review new submissions.
                </h3>

                <p className="mt-2 text-xs leading-6 text-[#85857D]">
                  Check incoming reports, examine their photographs, and
                  assess the AI suggestions before updating their status.
                </p>
              </div>

              <Link
                href="/admin/reports"
                className="mt-7 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-4 text-xs font-bold !text-white transition-colors hover:bg-[#333333]"
              >
                Review {submitted} new reports
                <ArrowRight size={15} />
              </Link>
            </div>
          </section>

          <AdminReportTable reports={reports} />
        </>
      )}
    </div>
  );
}
