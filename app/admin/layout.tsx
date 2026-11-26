
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import AdminShell from "@/components/admin/admin-shell";

function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-[#EAEAE3] border-t-[#D6A817]" />
          <p className="mt-4 text-sm font-semibold text-[#77776F]">
            Verifying administrator access...
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}

async function AdminLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: isAdmin, error: adminError } =
    await supabase.rpc("is_fixmap_admin");

  if (adminError || isAdmin !== true) {
    redirect("/dashboard");
  }

  return (
    <AdminShell
      email={user.email ?? "Administrator"}
      title="Overview"
      description="Monitor and manage community infrastructure reports."
    >
      {children}
    </AdminShell>
  );
}
