import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getAdminPortfolioData } from "@/lib/portfolio-service";
import { AdminDashboardShell } from "@/components/admin/admin-dashboard-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const { user, configured } = await getAuthenticatedAdmin();

  if (!configured) {
    redirect("/admin/login?reason=not_configured");
  }

  if (!user) {
    redirect("/admin/login");
  }

  const { data, extras } = await getAdminPortfolioData();

  return (
    <AdminDashboardShell
      initialData={data}
      initialExtras={extras}
      ownerEmail={user.email ?? ""}
    />
  );
}
