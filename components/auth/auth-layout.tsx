
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  description: string;
  footerText: string;
  footerLink: string;
  footerHref: string;
}

export default function AuthLayout({
  children,
  title,
  description,
  footerText,
  footerLink,
  footerHref,
}: AuthLayoutProps) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#F7F7F3] px-4 py-10 sm:px-6 sm:py-14">
      <div className="pointer-events-none absolute -left-40 top-[-150px] h-[400px] w-[400px] rounded-full bg-[#F2C230]/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 h-[450px] w-[450px] rounded-full bg-[#E9DCA9]/20 blur-[110px]" />

      <div className="relative z-10 mx-auto w-full max-w-[460px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link
            href="/"
            aria-label="Go to FixMap homepage"
            className="group inline-flex items-center gap-3"
          >
            <span className="flex h-[54px] w-[54px] items-center justify-center overflow-hidden rounded-full border border-black/10 bg-white shadow-sm transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/fixmap-logo.png"
                alt="FixMap logo"
                width={54}
                height={54}
                priority
                className="h-full w-full rounded-full object-cover"
              />
            </span>

            <span className="text-[27px] font-extrabold tracking-[-1.5px] text-[#171717]">
              Fix<span className="text-[#D6A817]">Map</span>.
            </span>
          </Link>

          <div className="mt-5 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F2C230]" />
            <span className="text-[10px] font-bold tracking-[2px] text-[#99760F]">
              COMMUNITY-POWERED REPORTING
            </span>
          </div>
        </div>

        <section className="rounded-[26px] border border-[#EAEAE3] bg-white p-6 shadow-[0_15px_55px_rgba(25,25,20,0.055)] sm:rounded-[30px] sm:p-9">
          <div className="mb-8 text-center">
            <h1 className="text-[29px] font-extrabold leading-tight tracking-[-1.2px] text-[#171717] sm:text-[33px]">
              {title}
            </h1>

            <p className="mx-auto mt-3 max-w-[340px] text-[13px] leading-6 text-[#85857D] sm:text-sm">
              {description}
            </p>
          </div>

          {children}
        </section>

        <div className="mt-7 text-center">
          <p className="text-[13px] text-[#77776F]">
            {footerText}{" "}
            <Link
              href={footerHref}
              className="font-bold text-[#99760F] underline-offset-4 transition-colors hover:text-[#171717] hover:underline"
            >
              {footerLink}
            </Link>
          </p>

          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A0A097] transition-colors hover:text-[#171717]"
          >
            <ArrowLeft size={13} />
            Back to FixMap homepage
          </Link>
        </div>

        <p className="mt-8 text-center text-[11px] tracking-wide text-[#AAA99F]">
          © FixMap. All rights reserved.
        </p>
      </div>
    </main>
  );
}
