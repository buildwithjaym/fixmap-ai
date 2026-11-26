
"use client";

import dynamic from "next/dynamic";
import type { MapReport } from "@/app/map/page";

const LeafletMap = dynamic(
  () => import("./leaflet-map"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[580px] items-center justify-center rounded-[24px] border border-[#E8E8E1] bg-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-[#E8E8E1] border-t-[#D6A817]" />

          <p className="mt-4 text-sm font-semibold text-[#292923]">
            Preparing your community map
          </p>

          <p className="mt-1 text-xs text-[#85857D]">
            Loading map tiles and report locations...
          </p>
        </div>
      </div>
    ),
  }
);

export default function CommunityMap({
  reports,
}: {
  reports: MapReport[];
}) {
  return <LeafletMap reports={reports} />;
}
