
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import DashboardNav from "@/components/dashboard/dashboard-nav";
import CommunityMap from "@/components/map/community-map";

export interface MapReport {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  latitude: number;
  longitude: number;
  location_text: string | null;
  created_at: string;
}

function MapLoading() {
  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-28 pt-7 sm:px-7 sm:pt-10 lg:px-10">
      <div className="animate-pulse">
        <div className="h-3 w-48 rounded bg-[#E8E8E1]" />
        <div className="mt-5 h-10 w-64 rounded-lg bg-[#E8E8E1]" />
        <div className="mt-3 h-4 w-96 max-w-full rounded bg-[#E8E8E1]" />
        <div className="mt-8 h-[520px] rounded-[24px] bg-[#E8E8E1]" />
      </div>
    </main>
  );
}

async function MapContent() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, title, description, category, severity, status, latitude, longitude, location_text, created_at"
    )
    .not("latitude", "is", null)
    .not("longitude", "is", null)
    .order("created_at", { ascending: false })
    .limit(500);

  const reports: MapReport[] = (data ?? [])
    .map((report) => ({
      id: report.id,
      title: report.title ?? "Untitled report",
      description: report.description ?? "",
      category: report.category ?? "other",
      severity: report.severity ?? "medium",
      status: report.status ?? "submitted",
      latitude: Number(report.latitude),
      longitude: Number(report.longitude),
      location_text: report.location_text ?? null,
      created_at: report.created_at,
    }))
    .filter(
      (report) =>
        Number.isFinite(report.latitude) &&
        Number.isFinite(report.longitude) &&
        report.latitude >= -90 &&
        report.latitude <= 90 &&
        report.longitude >= -180 &&
        report.longitude <= 180
    );

  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-28 pt-7 sm:px-7 sm:pt-10 lg:px-10">
      <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
            <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
              COMMUNITY INFRASTRUCTURE
            </p>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
            Community map.
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#85857D]">
            Explore reported infrastructure concerns, discover affected
            areas, and follow the progress of community reports.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#E8E8E1] bg-white px-4 py-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#99730C]">
            <span className="text-lg font-extrabold">
              {reports.length}
            </span>
          </span>

          <div>
            <p className="text-lg font-extrabold text-[#171717]">
              {reports.length}
            </p>
            <p className="text-[10px] text-[#85857D]">
              Mapped reports
            </p>
          </div>
        </div>
      </section>

      {error ? (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <h2 className="text-sm font-bold text-red-700">
            Unable to load community reports
          </h2>
          <p className="mt-2 text-xs leading-5 text-red-600">
            {error.message}
          </p>
        </section>
      ) : (
        <CommunityMap reports={reports} />
      )}
    </main>
  );
}

export default function MapPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <DashboardNav />

      <Suspense fallback={<MapLoading />}>
        <MapContent />
      </Suspense>
    </div>
  );
}
