
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import AuthLayout from "@/components/auth/auth-layout";

const inputClass =
  "h-[54px] w-full rounded-xl border border-[#E6E6DF] bg-[#FAFAF8] pl-11 pr-12 text-sm text-[#171717] outline-none transition-all duration-200 placeholder:text-[#AAA99F] hover:border-[#D4D3C9] focus:border-[#D6A817] focus:bg-white focus:ring-[3px] focus:ring-[#F2C230]/15 disabled:cursor-not-allowed disabled:opacity-60";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user) {
        toast.error(
          error?.message === "Email not confirmed"
            ? "Please verify your email before signing in."
            : "Invalid email or password. Please try again."
        );
        return;
      }

      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_fixmap_admin");

      if (adminError) {
        console.error("Administrator role check failed:", adminError);
      }

      const destination =
        !adminError && isAdmin === true
          ? "/admin"
          : "/dashboard";

      toast.success(
        destination === "/admin"
          ? "Welcome back, Administrator!"
          : "Welcome back to FixMap!"
      );

      router.replace(destination);
      router.refresh();
    } catch (error) {
      console.error("FixMap login error:", error);
      toast.error("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back."
      description="Sign in to continue reporting and tracking infrastructure concerns in your community."
      footerText="New to FixMap?"
      footerLink="Create an account"
      footerHref="/register"
    >
      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-[12px] font-bold text-[#34342F]"
          >
            Email address
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A197]"
            />

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={loading}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-[12px] font-bold text-[#34342F]"
          >
            Password
          </label>

          <div className="relative">
            <LockKeyhole
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A197]"
            />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={loading}
              className={inputClass}
            />

            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#999990] transition-colors hover:text-[#171717]"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-6 text-[13px] font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#303030] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {loading ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign in to FixMap
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </>
          )}
        </button>
      </form>

      <div className="mt-7 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#EAEAE3]" />
        <span className="text-[10px] font-semibold tracking-[1.5px] text-[#AAA99F]">
          SECURE ACCESS
        </span>
        <span className="h-px flex-1 bg-[#EAEAE3]" />
      </div>

      <div className="mt-5 flex items-start justify-center gap-2 text-center">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#A17B12]" />
        <p className="max-w-[300px] text-[11px] leading-5 text-[#999990]">
          Your account is securely authenticated through Supabase.
        </p>
      </div>
    </AuthLayout>
  );
}
