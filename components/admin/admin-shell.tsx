
"use client";

import { useState } from "react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";

interface AdminShellProps {
  children: React.ReactNode;
  email: string;
  title: string;
  description?: string;
}

export default function AdminShell({
  children,
  email,
  title,
  description,
}: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <AdminSidebar
        open={sidebarOpen}
        onClose={closeSidebar}
        email={email}
      />

      <div className="min-h-screen min-w-0 lg:pl-[260px]">
        <AdminHeader
          title={title}
          description={description}
          email={email}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
