
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ReportsTable, {
  type ManagedReport,
} from "@/components/admin/reports/reports-table";

export const metadata = {
  title: "Manage Reports | FixMap",
  description: "Review and manage community infrastructure reports.",
};

function ReportsLoading() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-2xl bg-white"
          />
        ))}
      </div>
      <div className="h-[450px] animate-pulse rounded-2xl bg-white" />
    </div>
  );
}

async function ReportsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const params = await searchParams;

  const requestedReportId =
    typeof params.report === "string" ? params.report : null;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reports")
    .select(`
      id,
      reporter_id,
      title,
      description,
      category,
      severity,
      status,
      latitude,
      longitude,
      location_text,
      created_at,
      updated_at,
      ai_suggested_category,
      ai_suggested_severity,
      ai_confidence,
      ai_analysis,
      ai_model,
      ai_analyzed_at
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-sm font-bold text-red-700">
          Unable to load community reports
        </h2>
        <p className="mt-2 break-words text-xs leading-6 text-red-600">
          {error.message}
        </p>
      </div>
    );
  }

  const rawReports = data ?? [];
  const reportIds = rawReports.map((report) => report.id);
  const residentIds = [
    ...new Set(rawReports.map((report) => report.reporter_id)),
  ];

  const [mediaResult, profilesResult, historyResult] =
    await Promise.all([
      reportIds.length
        ? supabase
            .from("report_media")
            .select(
              "id, report_id, uploaded_by, storage_path, mime_type, file_size_bytes, created_at"
            )
            .in("report_id", reportIds)
            .order("created_at", { ascending: true })
        : Promise.resolve({ data: [], error: null }),

      residentIds.length
        ? supabase
            .from("profiles")
            .select("id, full_name, avatar_url")
            .in("id", residentIds)
        : Promise.resolve({ data: [], error: null }),

      reportIds.length
        ? supabase
            .from("report_status_history")
            .select(
              "id, report_id, old_status, new_status, changed_by, note, created_at"
            )
            .in("report_id", reportIds)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [], error: null }),
    ]);

  if (mediaResult.error || profilesResult.error || historyResult.error) {
    console.error("Admin report related data error:", {
      media: mediaResult.error,
      profiles: profilesResult.error,
      history: historyResult.error,
    });
  }

  const media = mediaResult.data ?? [];
  const profiles = profilesResult.data ?? [];
  const history = historyResult.data ?? [];

  // Sign each photograph on its own. Supabase's batch createSignedUrls() call
  // reports failures per object but does not surface them through the
  // top-level `error`, so a denied/missing object silently became
  // url = null and rendered as "Image unavailable" with nothing in the logs.
  // Signing individually keeps the healthy photographs visible and records
  // the exact reason for the ones that cannot be signed.
  const signedUrlMap = new Map<string, string | null>();

  if (media.length > 0) {
    const photoBucket = supabase.storage.from("report-photos");
    const chunkSize = 10;

    for (let start = 0; start < media.length; start += chunkSize) {
      const chunk = media.slice(start, start + chunkSize);

      const signatures = await Promise.all(
        chunk.map(async (item) => {
          if (!item.storage_path) {
            console.error(
              `Report photo ${item.id} (report ${item.report_id}) has no storage path.`
            );
            return { mediaId: item.id, url: null };
          }

          try {
            const { data: signed, error: signedError } =
              await photoBucket.createSignedUrl(item.storage_path, 3600);

            if (signedError || !signed?.signedUrl) {
              console.error(
                `Unable to sign report photo ${item.id} at "${item.storage_path}":`,
                signedError?.message ?? "No signed URL was returned."
              );
              return { mediaId: item.id, url: null };
            }

            return { mediaId: item.id, url: signed.signedUrl };
          } catch (signError) {
            // A transport-level failure (for example "fetch failed") is worth
            // one retry before the photograph is marked unavailable.
            try {
              const retry = await photoBucket.createSignedUrl(
                item.storage_path,
                3600
              );

              if (!retry.error && retry.data?.signedUrl) {
                return { mediaId: item.id, url: retry.data.signedUrl };
              }

              console.error(
                `Unable to sign report photo ${item.id} at "${item.storage_path}" after retry:`,
                retry.error?.message ?? "No signed URL was returned."
              );
            } catch (retryError) {
              console.error(
                `Unable to sign report photo ${item.id} at "${item.storage_path}" after retry:`,
                retryError
              );
            }

            console.error(
              `Original signing error for report photo ${item.id}:`,
              signError
            );
            return { mediaId: item.id, url: null };
          }
        })
      );

      signatures.forEach((signature) => {
        signedUrlMap.set(signature.mediaId, signature.url);
      });
    }
  }

  const profileMap = new Map(
    profiles.map((profile) => [profile.id, profile])
  );

  const mediaMap = new Map<string, ManagedReport["media"]>();

  media.forEach((item) => {
    const existing = mediaMap.get(item.report_id) ?? [];

    existing.push({
      id: item.id,
      storage_path: item.storage_path,
      mime_type: item.mime_type,
      file_size_bytes: Number(item.file_size_bytes),
      created_at: item.created_at,
      url: signedUrlMap.get(item.id) ?? null,
    });

    mediaMap.set(item.report_id, existing);
  });

  const historyMap = new Map<string, ManagedReport["history"]>();

  history.forEach((item) => {
    const existing = historyMap.get(item.report_id) ?? [];

    existing.push({
      id: item.id,
      old_status: item.old_status,
      new_status: item.new_status,
      changed_by: item.changed_by,
      note: item.note,
      created_at: item.created_at,
    });

    historyMap.set(item.report_id, existing);
  });

  const reports: ManagedReport[] = rawReports.map((report) => {
    const profile = profileMap.get(report.reporter_id);

    return {
      ...report,
      latitude:
        report.latitude === null ? null : Number(report.latitude),
      longitude:
        report.longitude === null ? null : Number(report.longitude),
      ai_confidence:
        report.ai_confidence === null
          ? null
          : Number(report.ai_confidence),
      resident: {
        id: report.reporter_id,
        full_name: profile?.full_name ?? "Unknown resident",
        avatar_url: profile?.avatar_url ?? null,
      },
      media: mediaMap.get(report.id) ?? [],
      history: historyMap.get(report.id) ?? [],
    };
  });

  const statuses = [
    { label: "Total reports", value: reports.length, color: "text-[#99730C]", bg: "bg-[#FFF4D2]" },
    { label: "Submitted", value: reports.filter((r) => r.status === "submitted").length, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Under review", value: reports.filter((r) => r.status === "under_review").length, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Verified", value: reports.filter((r) => r.status === "verified").length, color: "text-violet-600", bg: "bg-violet-50" },
    { label: "In progress", value: reports.filter((r) => r.status === "in_progress").length, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Resolved", value: reports.filter((r) => r.status === "resolved").length, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  return (
    <div className="space-y-7">
      <section>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
          <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
            FIXMAP ADMINISTRATION
          </p>
        </div>

        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
              Reports management.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#85857D]">
              Review community reports, inspect uploaded evidence,
              assess AI recommendations, and manage report progress.
            </p>
          </div>

          <span className="w-fit rounded-xl border border-[#EAEAE3] bg-white px-4 py-3 text-xs font-bold text-[#171717]">
            {reports.length} total reports
          </span>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {statuses.map((item) => (
          <article
            key={item.label}
            className="rounded-2xl border border-[#EAEAE3] bg-white p-4 sm:p-5"
          >
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.bg}`}>
              <span className={`text-sm font-extrabold ${item.color}`}>
                {item.value}
              </span>
            </div>
            <p className="mt-4 text-xs font-bold text-[#171717]">
              {item.label}
            </p>
          </article>
        ))}
      </section>

      <ReportsTable
        reports={reports}
        initialReportId={requestedReportId}
      />
    </div>
  );
}

export default function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ReportsLoading />}>
      <ReportsContent searchParams={searchParams} />
    </Suspense>
  );
}
