import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorizedAdminEmail } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") || "/admin";

  if (!code) {
    return NextResponse.redirect(`${origin}/admin/login?reason=missing_code`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/admin/login?reason=not_configured`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user || !isAuthorizedAdminEmail(data.user.email)) {
    if (data.user) {
      await supabase.auth.signOut();
    }
    return NextResponse.redirect(`${origin}/admin/login?reason=unauthorized`);
  }

  return NextResponse.redirect(`${origin}${next.startsWith("/admin") ? next : "/admin"}`);
}
