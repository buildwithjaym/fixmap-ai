
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

interface AdminStatCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  description?: string;
  accent?: "yellow" | "blue" | "green" | "orange" | "red" | "violet";
}

const accents = {
  yellow: "bg-[#FFF4D2] text-[#98720B]",
  blue: "bg-blue-50 text-blue-700",
  green: "bg-emerald-50 text-emerald-700",
  orange: "bg-orange-50 text-orange-700",
  red: "bg-red-50 text-red-700",
  violet: "bg-violet-50 text-violet-700",
};

export default function AdminStatCard({
  label,
  value,
  icon,
  description,
  accent = "yellow",
}: AdminStatCardProps) {
  return (
    <div className="group rounded-2xl border border-[#EAEAE3] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DAD9CE] hover:shadow-[0_8px_25px_rgba(0,0,0,0.04)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${accents[accent]}`}
        >
          {icon}
        </div>

        <ArrowUpRight
          size={17}
          className="text-[#B6B6AE] transition-colors group-hover:text-[#98720B]"
        />
      </div>

      <div className="mt-6">
        <p className="text-xs font-medium text-[#85857D]">
          {label}
        </p>

        <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#171717]">
          {value}
        </p>

        {description && (
          <p className="mt-2 text-[11px] text-[#92928A]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
