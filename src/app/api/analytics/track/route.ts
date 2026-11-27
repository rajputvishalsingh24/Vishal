import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { analyticsTrackSchema } from "@/lib/validation";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

function getDailyVisitorHash(request: NextRequest): string {
  const ip = getClientIp(request);
  const ua = request.headers.get("user-agent") || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  return createHash("sha256")
    .update(`${ip}:${ua}:${day}`)
    .digest("hex")
    .slice(0, 24);
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ tracked: false });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ tracked: false }, { status: 400 });
  }

  const parsed = analyticsTrackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ tracked: false }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ tracked: false });
  }

  const cleanPath = parsed.data.path.split("?")[0].slice(0, 240);
  const visitorHash = getDailyVisitorHash(request);

  await supabase.from("analytics_events").insert({
    event_type: parsed.data.event_type,
    path: cleanPath,
    entity_slug: parsed.data.entity_slug,
    referrer_host: parsed.data.referrer_host || "direct",
    visitor_hash: visitorHash,
  });

  return NextResponse.json({ tracked: true });
}
