import React from "react";
import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/utils";
import { AdminLoginClient } from "@/components/admin/admin-login-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const configured = isSupabaseConfigured();

  return <AdminLoginClient reason={reason} configured={configured} />;
}
