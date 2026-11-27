import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

const DEFAULT_ADMIN_EMAIL = "2026MBAPM038@HSB.edu.in";

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
}

export function isAuthorizedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === getAdminEmail();
}

export async function getAuthenticatedAdmin() {
  if (!isSupabaseConfigured()) {
    return { user: null, supabase: null, configured: false as const };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { user: null, supabase: null, configured: false as const };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !isAuthorizedAdminEmail(user.email)) {
    return { user: null, supabase, configured: true as const };
  }

  return { user, supabase, configured: true as const };
}

export async function requireAdminApi() {
  const { user, supabase, configured } = await getAuthenticatedAdmin();

  if (!configured) {
    return {
      ok: false as const,
      response: NextResponse.json(
        {
          error:
            "Supabase is not configured. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
        },
        { status: 503 }
      ),
    };
  }

  if (!supabase || !user) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Unauthorized. Owner authentication required." },
        { status: 401 }
      ),
    };
  }

  return { ok: true as const, user, supabase };
}
