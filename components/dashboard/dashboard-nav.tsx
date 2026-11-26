"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Map,
  Plus,
  ClipboardList,
  UserRound,
  Bell,
} from "lucide-react";

const navigation = [
  { label: "Home", href: "/dashboard", icon: House },
  { label: "Map", href: "/map", icon: Map },
  { label: "Report", href: "/report", icon: Plus },
  { label: "Activity", href: "/activity", icon: ClipboardList },
  { label: "Profile", href: "/profile", icon: UserRound },
];

export default function DashboardNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    return (
      pathname === href ||
      (href !== "/dashboard" && pathname.startsWith(`${href}/`))
    );
  };

  return (
    <>
      {/* Desktop Navigation */}
      <header className="sticky top-0 z-40 hidden border-b border-[#EAEAE3] bg-white/90 backdrop-blur-xl md:block">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-8 xl:px-12">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
          >
            <Image
              src="/fixmap-logo.png"
              alt="FixMap"
              width={42}
              height={42}
              priority
              className="h-10 w-10 rounded-full object-cover"
            />

            <span className="text-[23px] font-extrabold tracking-tight text-[#171717]">
              Fix<span className="text-[#D6A817]">Map</span>.
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex h-full items-center gap-2"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              const isReport = item.href === "/report";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    isReport
                      ? "bg-[#F2C230] text-[#171717] hover:bg-[#E6B51F]"
                      : active
                        ? "bg-[#FFF5D9] text-[#92700D]"
                        : "text-[#77776F] hover:bg-[#F5F5F1] hover:text-[#171717]"
                  }`}
                >
                  <Icon size={17} strokeWidth={2} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center">
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#77776F] transition-colors hover:bg-[#F5F5F1] hover:text-[#171717]"
            >
              <Bell size={19} strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 md:hidden"
      >
        <div className="mx-auto grid max-w-[560px] grid-cols-5 items-center rounded-[24px] border border-white/15 bg-[#111111]/95 px-1.5 py-2 shadow-[0_-5px_35px_rgba(0,0,0,0.14)] backdrop-blur-2xl">
          {navigation.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            const isReport = item.href === "/report";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl py-1.5 transition-all duration-200"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-[16px] transition-all ${
                    isReport
                      ? "bg-[#F2C230] text-[#171717] shadow-[0_4px_15px_rgba(242,194,48,0.2)]"
                      : active
                        ? "bg-white/15 text-[#F2C230]"
                        : "text-white/85"
                  }`}
                >
                  <Icon
                    size={isReport ? 25 : 21}
                    strokeWidth={isReport ? 2.5 : 2}
                  />
                </span>

                <span
                  className={`text-[10px] font-semibold ${
                    isReport
                      ? "text-[#F2C230]"
                      : active
                        ? "text-[#F2C230]"
                        : "text-white/90"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}