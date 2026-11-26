
"use client";

import dynamic from "next/dynamic";

export interface AdminMapReport {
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
  imageUrls: string[];
}

const AdminMapCanvas = dynamic(
  () => import("./admin-map-canvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[680px] items-center justify-center rounded-2xl border border-[#EAEAE3] bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-[#EAEAE3] border-t-[#D6A817]" />
          <p className="text-xs font-medium text-[#85857D]">
            Loading community map...
          </p>
        </div>
      </div>
    ),
  }
);

export default function AdminCommunityMap({
  reports,
}: {
  reports: AdminMapReport[];
}) {
  return <AdminMapCanvas reports={reports} />;
}
