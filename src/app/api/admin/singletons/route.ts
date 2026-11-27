import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { recordNotification, recordRevision } from "@/lib/admin-audit";
import {
  aboutSchema,
  contactSchema,
  currentFocusSchema,
  opportunityStatusSchema,
  profileSchema,
  websiteSettingsSchema,
} from "@/lib/validation";

const SINGLETON_MAP = {
  profile: {
    table: "profile",
    label: "Profile Information",
    schema: profileSchema,
    defaultId: "00000000-0000-0000-0000-000000000001",
  },
  contact_details: {
    table: "contact_details",
    label: "Contact Information",
    schema: contactSchema,
    defaultId: "00000000-0000-0000-0000-000000000002",
  },
  website_settings: {
    table: "website_settings",
    label: "Website Settings",
    schema: websiteSettingsSchema,
    defaultId: "00000000-0000-0000-0000-000000000003",
  },
  about: {
    table: "about",
    label: "About Me",
    schema: aboutSchema,
    defaultId: "00000000-0000-0000-0000-000000000004",
  },
  current_focus: {
    table: "current_focus",
    label: "What I'm Focused On",
    schema: currentFocusSchema,
    defaultId: "00000000-0000-0000-0000-000000000005",
  },
  opportunity_status: {
    table: "opportunity_status",
    label: "Opportunity Status",
    schema: opportunityStatusSchema,
    defaultId: "00000000-0000-0000-0000-000000000006",
  },
} as const;

type SingletonKey = keyof typeof SINGLETON_MAP;

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: { section?: string; data?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const section = body.section as SingletonKey | undefined;
  if (!section || !(section in SINGLETON_MAP)) {
    return NextResponse.json(
      { error: "Unsupported section identifier." },
      { status: 400 }
    );
  }

  const config = SINGLETON_MAP[section];
  const parsed = config.schema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { data: existing } = await auth.supabase
    .from(config.table)
    .select("*")
    .limit(1)
    .maybeSingle();

  const targetId = existing?.id ?? config.defaultId;

  if (existing) {
    await recordRevision(auth.supabase, {
      entity_type: section,
      entity_id: targetId,
      entity_label: config.label,
      snapshot: existing as Record<string, unknown>,
      change_summary: `Snapshot before updating ${config.label}`,
    });
  }

  const { data: saved, error } = await auth.supabase
    .from(config.table)
    .upsert({ id: targetId, ...parsed.data }, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordNotification(auth.supabase, {
    type: "content_saved",
    title: `${config.label} updated`,
    message: `Saved changes to ${config.label}.`,
  });

  revalidatePath("/");
  revalidatePath("/admin");
  return NextResponse.json({ data: saved });
}
