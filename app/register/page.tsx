
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import AuthLayout from "@/components/auth/auth-layout";

const inputClass =
  "h-[52px] w-full rounded-xl border border-[#E6E6DF] bg-[#FAFAF8] pl-11 pr-12 text-[13px] text-[#171717] outline-none transition-all duration-200 placeholder:text-[#AAA99F] hover:border-[#D4D3C9] focus:border-[#D6A817] focus:bg-white focus:ring-[3px] focus:ring-[#F2C230]/15 disabled:cursor-not-allowed disabled:opacity-60";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const passwordChecks = [
    { label: "8+ characters", valid: password.length >= 8 },
    { label: "Uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "Lowercase letter", valid: /[a-z]/.test(password) },
    { label: "At least one number", valid: /[0-9]/.test(password) },
  ];

  const strength = passwordChecks.filter((item) => item.valid).length;

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    const name = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (name.length < 2 || name.length > 100) {
      toast.error("Name must contain between 2 and 100 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (strength !== 4) {
      toast.error("Please meet all password requirements.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: name,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      if (data.session) {
        toast.success("Your FixMap account is ready!");
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      setEmailSent(true);
      toast.success("Registration successful. Check your email.");
    } catch {
      toast.error("Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (emailSent) {
    return (
      <AuthLayout
        title="Check your inbox."
        description="One last step before joining your FixMap community."
        footerText="Already verified?"
        footerLink="Sign in"
        footerHref="/login"
      >
        <div className="rounded-2xl border border-[#EFE5C8] bg-[#FFFAEC] px-5 py-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F2C230] text-[#171717]">
            <Mail size={24} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-[#171717]">
            Verify your email
          </h2>

          <p className="mt-2 text-[13px] leading-6 text-[#85857D]">
            We sent a confirmation link to
          </p>

          <p className="mt-2 break-all text-sm font-bold text-[#171717]">
            {email.trim().toLowerCase()}
          </p>

          <p className="mt-4 text-xs leading-6 text-[#85857D]">
            Open the message and follow the link to activate your account.
            Remember to check your spam folder.
          </p>
        </div>

        <Link
          href="/login"
          className="mt-5 flex h-[52px] items-center justify-center gap-2 rounded-xl bg-[#171717] text-sm font-bold text-white transition-all hover:bg-[#333] hover:shadow-lg"
        >
          Continue to sign in
          <ArrowRight size={17} />
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account."
      description="Join your community and help make local infrastructure concerns visible."
      footerText="Already have an account?"
      footerLink="Sign in"
      footerHref="/login"
    >
      <form onSubmit={handleRegister} className="space-y-[18px]">
        <div>
          <label
            htmlFor="fullName"
            className="mb-2 block text-[12px] font-bold text-[#34342F]"
          >
            Full name
          </label>

          <div className="relative">
            <UserRound
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A197]"
            />

            <input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              minLength={2}
              maxLength={100}
              required
              disabled={loading}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-[12px] font-bold text-[#34342F]"
          >
            Email address
          </label>

          <div className="relative">
            <Mail
              size={17}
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
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A197]"
            />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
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
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {password.length > 0 && (
            <div className="mt-3 rounded-xl bg-[#F8F8F5] p-3">
              <div className="mb-3 flex gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      strength >= level
                        ? strength === 4
                          ? "bg-emerald-500"
                          : strength >= 2
                            ? "bg-amber-400"
                            : "bg-red-400"
                        : "bg-[#E5E5DD]"
                    }`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-2">
                {passwordChecks.map((item) => (
                  <p
                    key={item.label}
                    className={`flex items-center gap-1.5 text-[10px] ${
                      item.valid ? "text-emerald-700" : "text-[#999990]"
                    }`}
                  >
                    <Check size={12} />
                    {item.label}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-[12px] font-bold text-[#34342F]"
          >
            Confirm password
          </label>

          <div className="relative">
            <LockKeyhole
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A197]"
            />

            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              disabled={loading}
              className={inputClass}
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword((value) => !value)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              aria-pressed={showConfirmPassword}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#999990] transition-colors hover:text-[#171717]"
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {confirmPassword.length > 0 && (
            <p
              className={`mt-2 text-[11px] ${
                password === confirmPassword
                  ? "text-emerald-700"
                  : "text-red-500"
              }`}
            >
              {password === confirmPassword
                ? "Passwords match."
                : "Passwords do not match."}
            </p>
          )}
        </div>

        <div className="flex gap-2.5 rounded-xl border border-[#EEEDE6] bg-[#FAFAF8] p-3.5">
          <ShieldCheck
            size={18}
            className="mt-0.5 shrink-0 text-[#A17B12]"
          />
          <p className="text-[11px] leading-5 text-[#85857D]">
            Your account is protected by Supabase authentication. Use accurate
            information when submitting community reports.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-6 text-[13px] font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#303030] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {loading ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Creating your account...
            </>
          ) : (
            <>
              Create your account
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
