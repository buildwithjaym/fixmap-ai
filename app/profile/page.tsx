
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import DashboardNav from "@/components/dashboard/dashboard-nav";
import ProfileForm from "@/components/profile/profile-form";
import ReportDate from "@/components/dashboard/report-date";
import {
  ArrowLeft,
  CalendarDays,
  ShieldCheck,
  UserRound,
} from "lucide-react";

function ProfileLoading() {
  return (
    <section className="overflow-hidden rounded-[24px] border border-[#E8E8E1] bg-white">
      <div className="animate-pulse border-b border-[#EEEEEA] bg-[#FFFCF3] p-8">
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 rounded-full bg-[#E8E8E1]" />
          <div className="space-y-3">
            <div className="h-5 w-40 rounded bg-[#E8E8E1]" />
            <div className="h-3 w-48 rounded bg-[#E8E8E1]" />
          </div>
        </div>
      </div>
      <div className="space-y-5 p-8">
        <div className="h-5 w-48 rounded bg-[#E8E8E1]" />
        <div className="h-12 w-full rounded-xl bg-[#F1F1EC]" />
        <div className="h-12 w-full rounded-xl bg-[#F1F1EC]" />
        <div className="h-11 w-36 rounded-full bg-[#E8E8E1]" />
      </div>
    </section>
  );
}

async function ProfileContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Profile loading error:", error.message);
  }

  const fullName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    "FixMap Resident";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0].toUpperCase())
    .join("");

  return (
    <>
      <section className="overflow-hidden rounded-[24px] border border-[#E8E8E1] bg-white">
        <div className="border-b border-[#EEEEEA] bg-[#FFFCF3] px-6 py-7 sm:px-8">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#F2C230] text-2xl font-extrabold text-[#171717] shadow-sm">
              {profile?.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt={fullName}
                  width={80}
                  height={80}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials || <UserRound size={30} />
              )}
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-extrabold text-[#171717]">
                {fullName}
              </h2>
              <p className="mt-1 text-sm text-[#85857D]">
                {user.email}
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EAF8F0] px-3 py-1.5 text-[10px] font-bold text-[#18834C]">
                <ShieldCheck size={13} />
                Authenticated account
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          <div className="mb-7">
            <h2 className="text-base font-extrabold text-[#171717]">
              Personal information
            </h2>
            <p className="mt-1 text-xs text-[#85857D]">
              Update the information associated with your account.
            </p>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Unable to load your profile. Please refresh the page.
            </div>
          ) : !profile ? (
            <div className="rounded-xl border border-[#E8E8E1] bg-[#FAFAF8] p-4 text-sm text-[#77776F]">
              Your profile record could not be found.
            </div>
          ) : (
            <ProfileForm
              userId={user.id}
              fullName={profile.full_name}
              email={user.email ?? ""}
            />
          )}
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[20px] border border-[#E8E8E1] bg-white p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#99730C]">
              <CalendarDays size={19} />
            </span>
            <div>
              <p className="text-xs font-bold text-[#171717]">
                Member since
              </p>
              <p className="mt-1 text-xs text-[#85857D]">
                {profile?.created_at ? (
                  <ReportDate date={profile.created_at} />
                ) : (
                  "Unavailable"
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#E8E8E1] bg-white p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#3977D5]">
              <ShieldCheck size={19} />
            </span>
            <div>
              <p className="text-xs font-bold text-[#171717]">
                Account security
              </p>
              <p className="mt-1 text-xs text-[#85857D]">
                Protected by Supabase authentication
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <DashboardNav />

      <main className="mx-auto max-w-[1100px] px-4 pb-32 pt-8 sm:px-7 sm:pt-12">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#85857D] transition hover:text-[#171717]"
          >
            <ArrowLeft size={15} />
            Back to dashboard
          </Link>

          <div className="mt-7">
            <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
              ACCOUNT SETTINGS
            </p>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
              Your profile.
            </h1>

            <p className="mt-2 text-sm text-[#85857D]">
              Manage your personal information and account settings.
            </p>
          </div>
        </div>

        <Suspense fallback={<ProfileLoading />}>
          <ProfileContent />
        </Suspense>

        <div className="mt-8 border-t border-[#E8E8E1] pt-6 text-center">
          <p className="text-[11px] text-[#85857D]">
            FixMap · See it. Report it. Fix it.
          </p>
        </div>
      </main>
    </div>
  );
}
