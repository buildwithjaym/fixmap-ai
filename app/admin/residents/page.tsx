
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ResidentsTable, {
  type ResidentRecord,
} from "@/components/admin/residents/residents-table";

export const metadata = {
  title: "Residents | FixMap Administration",
  description: "Manage registered FixMap residents.",
};

function ResidentsLoading() {
  return (
    <div className="space-y-5">
      <div className="h-28 animate-pulse rounded-2xl bg-[#EAEAE3]" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-2xl bg-[#EAEAE3]"
          />
        ))}
      </div>

      <div className="h-80 animate-pulse rounded-2xl bg-[#EAEAE3]" />
    </div>
  );
}

async function ResidentsContent() {
  await connection();

  const supabase = await createClient();

  const [profilesResult, reportsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, avatar_url, created_at")
      .order("created_at", { ascending: false }),

    supabase
      .from("reports")
      .select("reporter_id, created_at"),
  ]);

  const databaseError =
    profilesResult.error || reportsResult.error;

  if (databaseError) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5 sm:p-6">
        <h2 className="text-sm font-bold text-red-700">
          Unable to load residents
        </h2>

        <p className="mt-2 break-words text-xs leading-6 text-red-600">
          {databaseError.message}
        </p>

        <p className="mt-2 text-xs leading-5 text-red-600">
          Check your Supabase administrator policies and table permissions.
        </p>
      </section>
    );
  }

  const activityByResident = new Map<
    string,
    {
      reportCount: number;
      latestReportAt: string | null;
    }
  >();

  for (const report of reportsResult.data ?? []) {
    if (!report.reporter_id) continue;

    const current = activityByResident.get(report.reporter_id) ?? {
      reportCount: 0,
      latestReportAt: null,
    };

    current.reportCount += 1;

    if (
      !current.latestReportAt ||
      report.created_at > current.latestReportAt
    ) {
      current.latestReportAt = report.created_at;
    }

    activityByResident.set(report.reporter_id, current);
  }

  const residents: ResidentRecord[] = (
    profilesResult.data ?? []
  ).map((profile) => {
    const activity = activityByResident.get(profile.id);

    return {
      id: profile.id,
      full_name: profile.full_name || "Unnamed resident",
      avatar_url: profile.avatar_url,
      created_at: profile.created_at,
      report_count: activity?.reportCount ?? 0,
      latest_report_at: activity?.latestReportAt ?? null,
    };
  });

  return <ResidentsTable residents={residents} />;
}

export default function AdminResidentsPage() {
  return (
    <div className="space-y-7">
      <Suspense fallback={<ResidentsLoading />}>
        <ResidentsContent />
      </Suspense>
    </div>
  );
}
