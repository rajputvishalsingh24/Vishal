import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { recordNotification } from "@/lib/admin-audit";

export const dynamic = "force-dynamic";

const ALLOWED_RESTORE_TABLES = new Set([
  "profile",
  "contact_details",
  "website_settings",
  "about",
  "current_focus",
  "opportunity_status",
  "projects",
  "articles",
]);

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("content_revisions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    revisionId?: string;
  };

  if (!body.revisionId) {
    return NextResponse.json(
      { error: "revisionId is required." },
      { status: 400 }
    );
  }

  const { data: revision, error: fetchError } = await auth.supabase
    .from("content_revisions")
    .select("*")
    .eq("id", body.revisionId)
    .maybeSingle();

  if (fetchError || !revision) {
    return NextResponse.json({ error: "Revision not found." }, { status: 404 });
  }

  const table = String(revision.entity_type);
  if (!ALLOWED_RESTORE_TABLES.has(table)) {
    return NextResponse.json(
      { error: "Unsupported entity type for restore." },
      { status: 400 }
    );
  }

  const snapshot = { ...(revision.snapshot as Record<string, unknown>) };
  delete snapshot.created_at;
  delete snapshot.updated_at;

  const { data: restored, error: restoreError } = await auth.supabase
    .from(table)
    .upsert({ ...snapshot, id: revision.entity_id }, { onConflict: "id" })
    .select("*")
    .single();

  if (restoreError) {
    return NextResponse.json({ error: restoreError.message }, { status: 500 });
  }

  await recordNotification(auth.supabase, {
    type: "content_saved",
    title: "Previous version restored",
    message: `Restored "${revision.entity_label}" from saved revision history.`,
  });

  revalidatePath("/");
  revalidatePath("/insights");
  revalidatePath("/admin");

  return NextResponse.json({
    data: restored,
    entity_type: table,
  });
}
