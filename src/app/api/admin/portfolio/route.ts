import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getAdminPortfolioData } from "@/lib/portfolio-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data, extras } = await getAdminPortfolioData();
  return NextResponse.json({ data, extras });
}
