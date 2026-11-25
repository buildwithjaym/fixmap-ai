
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Clock3,
  Construction,
  Lightbulb,
  MapPin,
  MapPinned,
  Plus,
  ShieldCheck,
  Waves,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import DashboardNav from "@/components/dashboard/dashboard-nav";
import SignOutButton from "@/components/auth/sign-out-button";

const issueTypes = [
  {
    label: "Road damage",
    description: "Potholes and damaged roads",
    icon: Construction,
  },
  {
    label: "Streetlights",
    description: "Broken or faulty lights",
    icon: Lightbulb,
  },
  {
    label: "Flooding",
    description: "Drainage and water issues",
    icon: Waves,
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "there";

  const firstName = fullName.trim().split(/\s+/)[0];

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <DashboardNav />

      <main className="mx-auto max-w-[1440px] px-5 pb-32 pt-8 sm:px-8 md:pb-12 md:pt-10 xl:px-12">
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
              <p className="text-[10px] font-bold tracking-[2px] text-[#92700D]">
                YOUR COMMUNITY DASHBOARD
              </p>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-[38px]">
              Hello, {firstName}.
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#85857D]">
              Let's make your community a better place, one report at a time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#E8E5D9] bg-[#F2C230] text-sm font-bold text-[#171717]">
              {profile?.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt="Profile avatar"
                  width={44}
                  height={44}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <div className="min-w-0">
              <p className="max-w-[180px] truncate text-sm font-bold text-[#171717]">
                {fullName}
              </p>
              <p className="text-xs text-[#85857D]">FixMap member</p>
            </div>

            <SignOutButton />
          </div>
        </section>

        <section className="relative mt-9 overflow-hidden rounded-[28px] bg-[#F2C230] p-7 sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -right-20 -top-36 h-80 w-80 rounded-full border-[55px] border-black/[0.045]" />
          <div className="pointer-events-none absolute -bottom-36 right-[30%] h-72 w-72 rounded-full border-[45px] border-black/[0.035]" />

          <div className="relative z-10 max-w-[620px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/25 px-3 py-1.5 text-[10px] font-bold tracking-[1.5px] text-[#5B470E]">
              <MapPin size={13} />
              MAKE YOUR COMMUNITY VISIBLE
            </span>

            <h2 className="mt-6 max-w-[550px] text-3xl font-extrabold leading-tight tracking-[-1.5px] text-[#171717] sm:text-4xl lg:text-[48px]">
              See something that needs fixing?
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#594A1E] sm:text-base">
              Report potholes, broken streetlights, damaged sidewalks, and
              other infrastructure problems in your community.
            </p>

            <Link
              href="/report"
              className="group mt-7 inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-[#171717] px-7 py-3.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:bg-[#303030] hover:shadow-lg"
            >
              <Plus size={19} />
              Create a report
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="pointer-events-none absolute bottom-8 right-12 hidden h-44 w-44 items-center justify-center rounded-full border border-black/10 lg:flex">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[#171717] text-[#F2C230] shadow-xl">
              <MapPinned size={54} strokeWidth={1.4} />
            </div>
          </div>
        </section>

        <section className="mt-11">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
                GET STARTED
              </p>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-[#171717] sm:text-2xl">
                What would you like to do?
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/report"
              className="group rounded-[22px] border border-[#E9E9E1] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#E7CB6A] hover:shadow-[0_12px_30px_rgba(0,0,0,0.045)]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3CF] text-[#99730C]">
                <Camera size={23} />
              </span>
              <h3 className="mt-5 font-bold text-[#171717]">
                Report a problem
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#85857D]">
                Upload a photo and document an infrastructure concern.
              </p>
              <span className="mt-5 flex items-center gap-2 text-xs font-bold text-[#99730C]">
                Start reporting
                <ArrowUpRight size={15} />
              </span>
            </Link>

            <Link
              href="/map"
              className="group rounded-[22px] border border-[#E9E9E1] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#E7CB6A] hover:shadow-[0_12px_30px_rgba(0,0,0,0.045)]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F0E9] text-[#45453F]">
                <MapPinned size={23} />
              </span>
              <h3 className="mt-5 font-bold text-[#171717]">
                Explore the map
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#85857D]">
                Discover infrastructure concerns by their reported locations.
              </p>
              <span className="mt-5 flex items-center gap-2 text-xs font-bold text-[#99730C]">
                Open community map
                <ArrowUpRight size={15} />
              </span>
            </Link>

            <Link
              href="/activity"
              className="group rounded-[22px] border border-[#E9E9E1] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#E7CB6A] hover:shadow-[0_12px_30px_rgba(0,0,0,0.045)]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2EC] text-[#397B51]">
                <Clock3 size={23} />
              </span>
              <h3 className="mt-5 font-bold text-[#171717]">
                Track your reports
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#85857D]">
                Follow updates and review the progress of your submissions.
              </p>
              <span className="mt-5 flex items-center gap-2 text-xs font-bold text-[#99730C]">
                View activity
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </div>
        </section>

        <section className="mt-11 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="overflow-hidden rounded-[24px] border border-[#E9E9E1] bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
                  YOUR REPORT HISTORY
                </p>
                <h2 className="mt-2 text-xl font-bold text-[#171717]">
                  Recent reports
                </h2>
              </div>

              <Link
                href="/activity"
                className="flex items-center gap-1 text-xs font-bold text-[#99730C] hover:text-[#171717]"
              >
                View all
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F7F3] text-[#A19F92]">
                <ClipboardListIcon />
              </div>

              <h3 className="mt-5 text-sm font-bold text-[#171717]">
                Your reports will appear here
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-[#929289]">
                Once you submit an infrastructure report, you can follow its
                status and updates from this section.
              </p>

              <Link
                href="/report"
                className="mt-5 text-xs font-bold text-[#99730C] hover:underline"
              >
                Submit your first report
              </Link>
            </div>
          </div>

          <div className="rounded-[24px] border border-[#E9E9E1] bg-white p-6 sm:p-8">
            <p className="text-[10px] font-bold tracking-[1.8px] text-[#A17D14]">
              REPORTING GUIDE
            </p>

            <h2 className="mt-2 text-xl font-bold text-[#171717]">
              What can you report?
            </h2>

            <div className="mt-6 space-y-5">
              {issueTypes.map((issue) => {
                const Icon = issue.icon;

                return (
                  <div key={issue.label} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F5EF] text-[#77766C]">
                      <Icon size={19} />
                    </span>

                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#252520]">
                        {issue.label}
                      </p>
                      <p className="mt-1 text-xs text-[#929289]">
                        {issue.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link
              href="/report"
              className="mt-7 flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E8E5D9] text-xs font-bold text-[#35352F] transition-colors hover:border-[#D6A817] hover:bg-[#FFF9E8]"
            >
              Report an infrastructure issue
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        <section className="mt-7 flex flex-col justify-between gap-4 rounded-[22px] border border-[#E8E5D9] bg-[#FFF9E9] p-6 sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2C230] text-[#171717]">
              <ShieldCheck size={20} />
            </span>

            <div>
              <h3 className="text-sm font-bold text-[#171717]">
                Help keep FixMap accurate
              </h3>
              <p className="mt-1 max-w-xl text-xs leading-6 text-[#85857D]">
                Provide clear descriptions, accurate locations, and genuine
                photos when reporting community infrastructure problems.
              </p>
            </div>
          </div>

          <Link
            href="/profile"
            className="flex shrink-0 items-center gap-2 text-xs font-bold text-[#92700D] hover:text-[#171717]"
          >
            View your profile
            <ArrowRight size={15} />
          </Link>
        </section>

        <footer className="mt-10 border-t border-[#E7E7DF] pt-6 text-center">
          <p className="text-[11px] text-[#A2A197]">
            FixMap · See it. Report it. Fix it.
          </p>
        </footer>
      </main>
    </div>
  );
}

function ClipboardListIcon() {
  return <ClipboardList size={27} strokeWidth={1.6} />;
}
