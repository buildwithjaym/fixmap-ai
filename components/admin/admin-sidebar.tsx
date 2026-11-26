
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Settings,
  Map,
  ShieldCheck,
  X,
  LogOut,
  LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Reports", href: "/admin/reports", icon: ClipboardList },
  { label: "Residents", href: "/admin/residents", icon: Users },
  { label: "Community Map", href: "/admin/map", icon: Map },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

interface AdminSidebarProps {
  open?: boolean;
  onClose?: () => void;
  email?: string;
}

export default function AdminSidebar({
  open = false,
  onClose,
  email,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        toast.error("Unable to sign out. Please try again.");
        setLoggingOut(false);
        return;
      }

      toast.success("Successfully signed out.");

      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Something went wrong while signing out.");
      setLoggingOut(false);
    }
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#EAEAE3] bg-white shadow-sm transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#EEEEEA] px-5">
          <Link
            href="/admin"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <Image
              src="/fixmap-logo.png"
              alt="FixMap"
              width={40}
              height={40}
              priority
              className="h-10 w-10 rounded-full object-cover"
            />

            <span className="text-[21px] font-extrabold tracking-tight text-[#171717]">
              Fix<span className="text-[#D6A817]">Map</span>.
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-[#77776F] transition-colors hover:bg-[#F5F5F1] lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Administration */}
        <div className="px-5 pt-6">
          <div className="flex items-center gap-3 rounded-xl bg-[#FFF7E2] p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2C230] text-[#171717]">
              <ShieldCheck size={19} />
            </span>

            <div className="min-w-0">
              <p className="text-xs font-bold text-[#70560B]">
                Administration
              </p>
              <p className="mt-0.5 text-[10px] text-[#927B3D]">
                FixMap control center
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-5 pt-8">
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.8px] text-[#A0A098]">
            WORKSPACE
          </p>

          <nav aria-label="Admin navigation" className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition-all ${
                    active
                      ? "bg-[#FFF4D2] text-[#8E6C0D]"
                      : "text-[#77776F] hover:bg-[#F6F6F2] hover:text-[#171717]"
                  }`}
                >
                  <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Account and Logout */}
        <div className="mt-auto border-t border-[#EEEEEA] p-5">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-[#F8F8F5] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#171717] text-white">
              <ShieldCheck size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#171717]">
                Administrator
              </p>

              <p className="mt-1 truncate text-[10px] text-[#85857D]">
                {email || "Authorized account"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-4 text-xs font-bold !text-white transition-colors hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                <span className="!text-white">Signing out...</span>
              </>
            ) : (
              <>
                <LogOut size={16} />
                <span className="!text-white">Sign out</span>
              </>
            )}
          </button>

          <p className="mt-4 text-center text-[10px] text-[#AAA99F]">
            FixMap Administration
          </p>
        </div>
      </aside>
    </>
  );
}
