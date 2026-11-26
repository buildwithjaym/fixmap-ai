
"use client";

import { Menu, ShieldCheck } from "lucide-react";

interface AdminHeaderProps {
  title: string;
  description?: string;
  email?: string;
  onMenuClick?: () => void;
}

export default function AdminHeader({
  title,
  description,
  email = "Administrator",
  onMenuClick,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex min-h-[78px] items-center justify-between border-b border-[#EAEAE3] bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAE3] text-[#55554F] hover:bg-[#F6F6F2] lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-extrabold tracking-tight text-[#171717] sm:text-xl">
            {title}
          </h1>

          {description && (
            <p className="mt-1 hidden truncate text-xs text-[#85857D] sm:block">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="ml-3 flex shrink-0 items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-xs font-bold text-[#171717]">
            {email}
          </p>
          <p className="mt-1 text-[10px] font-medium text-[#A17D14]">
            Administrator
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF4D2] text-[#92700D]">
          <ShieldCheck size={19} />
        </div>
      </div>
    </header>
  );
}
