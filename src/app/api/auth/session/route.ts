import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const { user, configured } = await getAuthenticatedAdmin();
  return NextResponse.json({
    configured,
    authenticated: Boolean(user),
    isOwner: Boolean(user),
    email: user?.email ?? null,
  });
}
