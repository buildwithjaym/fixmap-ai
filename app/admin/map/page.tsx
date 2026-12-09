
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import AdminCommunityMap, {
  type AdminMapReport,
} from "@/components/admin/map/admin-community-map";

export const metadata = {
  title: "Community Map | FixMap Administration",
  description:
    "Monitor and manage reported infrastructure concerns across the community.",
};

function MapLoading() {
  return (
    <div className="h-[680px] animate-pulse rounded-2xl border border-[#EAEAE3] bg-white" />
  );
}

async function MapContent() {
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, title, description, category, severity, status, latitude, longitude, location_text, created_at"
    )
    .not("latitude", "is", null)
    .not("longitude", "is", null)
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-bold text-red-700">
          Unable to load community map
        </h2>
        <p className="mt-2 break-words text-sm text-red-600">
          {error.message}
        </p>
      </div>
    );
  }

  const validData = (data ?? []).filter((report) => {
    const latitude = Number(report.latitude);
    const longitude = Number(report.longitude);

    return (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    );
  });

  const reportIds = validData.map((report) => report.id);

  const imageMap = new Map<string, string[]>();

  if (reportIds.length > 0) {
    const { data: media, error: mediaError } = await supabase
      .from("report_media")
      .select("report_id, storage_path")
      .in("report_id", reportIds);

    if (mediaError) {
      console.error(
        "Unable to load report photographs:",
        mediaError.message
      );
    } else {
      const imageResults = await Promise.all(
        (media ?? []).map(async (item) => {
          const { data: signedImage, error: signedError } =
            await supabase.storage
              .from("report-photos")
              .createSignedUrl(item.storage_path, 3600);

          if (signedError || !signedImage?.signedUrl) {
            console.error(
              `Unable to sign report photo at "${item.storage_path}" (report ${item.report_id}):`,
              signedError?.message ?? "No signed URL was returned."
            );
            return null;
          }

          return {
            reportId: item.report_id,
            url: signedImage.signedUrl,
          };
        })
      );

      for (const image of imageResults) {
        if (!image) continue;

        const current = imageMap.get(image.reportId) ?? [];
        current.push(image.url);
        imageMap.set(image.reportId, current);
      }
    }
  }

  const reports: AdminMapReport[] = validData.map((report) => ({
    id: report.id,
    title: report.title ?? "Untitled report",
    description: report.description ?? "",
    category: report.category ?? "other",
    severity: report.severity ?? "medium",
    status: report.status ?? "submitted",
    latitude: Number(report.latitude),
    longitude: Number(report.longitude),
    location_text: report.location_text,
    created_at: report.created_at,
    imageUrls: imageMap.get(report.id) ?? [],
  }));

  return <AdminCommunityMap reports={reports} />;
}

export default function AdminMapPage() {
  return (
    <div className="space-y-7">
      <section>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
          <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
            FIXMAP ADMINISTRATION
          </p>
        </div>

        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
              Community map.
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#85857D]">
              Monitor infrastructure concerns, identify affected
              locations, review resident submissions, and manage
              report progress directly from the map.
            </p>
          </div>
        </div>
      </section>

      <Suspense fallback={<MapLoading />}>
        <MapContent />
      </Suspense>
    </div>
  );
}
