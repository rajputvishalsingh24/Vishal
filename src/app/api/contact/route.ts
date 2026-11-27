import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { publicContactSubmissionSchema } from "@/lib/validation";

const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const ipHits = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

function hashIp(ip: string): string {
  const day = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`${ip}:${day}:contact`).digest("hex").slice(0, 24);
}

function isRateLimited(ipHash: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ipHash) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ipHash, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ipHash, recent);
  return false;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = publicContactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check all required fields.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // Honeypot spam protection (silent success for bots)
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({
      message: "Thank you for reaching out. Your message has been received.",
    });
  }

  // Basic human-timing check against instant automated posts
  if (
    parsed.data.formStartedAt &&
    Date.now() - parsed.data.formStartedAt < 1200
  ) {
    return NextResponse.json(
      { error: "Please take a moment before submitting the form." },
      { status: 429 }
    );
  }

  const ipHash = hashIp(getClientIp(request));
  if (isRateLimited(ipHash)) {
    return NextResponse.json(
      {
        error:
          "Too many contact requests from this connection. Please try again later or email directly.",
      },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database storage is not configured in this environment. Please use the Email Me button directly.",
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Unable to connect to storage service." },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("contact_submissions").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    organisation: parsed.data.organisation || "",
    purpose: parsed.data.purpose,
    message: parsed.data.message,
    status: "unread",
    ip_hash: ipHash,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not save your message. Please try emailing directly." },
      { status: 500 }
    );
  }

  // Log privacy-conscious analytics event and admin notification (non-blocking)
  try {
    await supabase.from("analytics_events").insert({
      event_type: "contact_submit",
      path: "/#contact",
      entity_slug: parsed.data.purpose,
      referrer_host: "direct",
      visitor_hash: ipHash,
    });
  } catch {
    // ignore
  }

  return NextResponse.json(
    {
      message: "Thank you for reaching out. Your message has been received.",
    },
    { status: 201 }
  );
}
