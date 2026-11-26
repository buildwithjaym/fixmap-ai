
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  LogOut,
  LoaderCircle,
} from "lucide-react";

interface ProfileFormProps {
  userId: string;
  fullName: string;
  email: string;
}

export default function ProfileForm({
  userId,
  fullName,
  email,
}: ProfileFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState(fullName);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function updateProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      toast.error("Please enter a valid full name.");
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: trimmedName,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) {
      toast.error("Unable to update your profile.");
      setSaving(false);
      return;
    }

    toast.success("Your profile has been updated.");
    setSaving(false);
    router.refresh();
  }

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setChangingPassword(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      toast.error(error.message);
      setChangingPassword(false);
      return;
    }

    setPassword("");
    setConfirmPassword("");
    setChangingPassword(false);
    toast.success("Your password has been changed.");
  }

  async function signOut() {
    setSigningOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error("Unable to sign out. Please try again.");
      setSigningOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="space-y-10">
      <form onSubmit={updateProfile} className="space-y-5">
        <div>
          <label className="mb-2 block text-xs font-bold text-[#35352F]">
            Full name
          </label>

          <div className="relative">
            <UserRound
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99998F]"
            />
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              maxLength={100}
              required
              className="h-12 w-full rounded-xl border border-[#E8E8E1] bg-[#FAFAF8] pl-11 pr-4 text-sm text-[#171717] outline-none transition focus:border-[#D6A817] focus:bg-white focus:ring-2 focus:ring-[#F2C230]/15"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold text-[#35352F]">
            Email address
          </label>

          <div className="relative">
            <Mail
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99998F]"
            />
            <input
              type="email"
              value={email}
              readOnly
              className="h-12 w-full cursor-not-allowed rounded-xl border border-[#E8E8E1] bg-[#F3F3EF] pl-11 pr-4 text-sm text-[#85857D] outline-none"
            />
          </div>

          <p className="mt-2 text-[11px] text-[#85857D]">
            Your registered email address cannot be changed here.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || name.trim() === fullName}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#171717] px-6 text-sm font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {saving ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Saving changes..." : "Save changes"}
        </button>
      </form>

      <div className="border-t border-[#EEEEEA]" />

      <form onSubmit={updatePassword} className="space-y-5">
        <div>
          <h3 className="text-base font-extrabold text-[#171717]">
            Change password
          </h3>
          <p className="mt-1 text-xs text-[#85857D]">
            Choose a strong password to protect your account.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold text-[#35352F]">
            New password
          </label>

          <div className="relative">
            <LockKeyhole
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99998F]"
            />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter new password"
              minLength={8}
              className="h-12 w-full rounded-xl border border-[#E8E8E1] bg-[#FAFAF8] pl-11 pr-12 text-sm text-[#171717] outline-none transition focus:border-[#D6A817] focus:bg-white focus:ring-2 focus:ring-[#F2C230]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#85857D]"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold text-[#35352F]">
            Confirm new password
          </label>

          <div className="relative">
            <LockKeyhole
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99998F]"
            />
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
              minLength={8}
              className="h-12 w-full rounded-xl border border-[#E8E8E1] bg-[#FAFAF8] pl-11 pr-12 text-sm text-[#171717] outline-none transition focus:border-[#D6A817] focus:bg-white focus:ring-2 focus:ring-[#F2C230]/15"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#85857D]"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={changingPassword || !password || !confirmPassword}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#E8E8E1] bg-white px-6 text-sm font-bold text-[#171717] transition hover:bg-[#FFF9E9] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {changingPassword ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <LockKeyhole size={17} />
          )}
          {changingPassword ? "Updating password..." : "Update password"}
        </button>
      </form>

      <div className="border-t border-[#EEEEEA]" />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-extrabold text-[#171717]">
            Sign out of FixMap
          </h3>
          <p className="mt-1 text-xs text-[#85857D]">
            End your current session on this device.
          </p>
        </div>

        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-red-200 px-5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          {signingOut ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <LogOut size={16} />
          )}
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );
}
