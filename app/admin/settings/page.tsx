
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import AdminSettingsPanel from "@/components/admin/settings/admin-settings-panel";

export const metadata = {
  title: "Settings | FixMap Administration",
  description: "Manage FixMap administrator and platform settings.",
};

function SettingsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-24 animate-pulse rounded-2xl bg-white" />
      <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className="h-80 animate-pulse rounded-2xl bg-white" />
        <div className="h-[500px] animate-pulse rounded-2xl bg-white" />
      </div>
    </div>
  );
}

async function SettingsContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm font-bold text-red-700">
          Unable to load administrator account.
        </p>
        <p className="mt-2 text-xs text-red-600">
          Please sign in again and retry.
        </p>
      </div>
    );
  }

  const { data: isAdmin, error: adminError } =
    await supabase.rpc("is_fixmap_admin");

  if (adminError || isAdmin !== true) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm font-bold text-red-700">
          Administrator access required.
        </p>
      </div>
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Administrator profile error:", profileError);
  }

  return (
    <AdminSettingsPanel
      email={user.email ?? "Administrator"}
      initialName={profile?.full_name ?? ""}
    />
  );
}

export default function AdminSettingsPage() {
  return (
    <div className="space-y-7">
      <Suspense fallback={<SettingsLoading />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
