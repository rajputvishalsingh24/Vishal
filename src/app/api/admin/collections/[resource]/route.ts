import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { recordNotification, recordRevision } from "@/lib/admin-audit";
import { slugify } from "@/lib/utils";
import {
  articleSchema,
  educationSchema,
  experienceSchema,
  interestSchema,
  optionalHighlightSchema,
  projectSchema,
  reorderSchema,
  skillSchema,
} from "@/lib/validation";

const COLLECTION_MAP = {
  experiences: {
    table: "experiences",
    label: "Experience",
    schema: experienceSchema,
  },
  projects: {
    table: "projects",
    label: "Project",
    schema: projectSchema,
  },
  articles: {
    table: "articles",
    label: "Article",
    schema: articleSchema,
  },
  optional_highlights: {
    table: "optional_highlights",
    label: "Optional Highlight",
    schema: optionalHighlightSchema,
  },
  skills: {
    table: "skills",
    label: "Skill Category",
    schema: skillSchema,
  },
  education: {
    table: "education",
    label: "Education",
    schema: educationSchema,
  },
  interests: {
    table: "interests",
    label: "Interest",
    schema: interestSchema,
  },
} as const;

type ResourceKey = keyof typeof COLLECTION_MAP;

function getResourceConfig(resource: string) {
  if (!(resource in COLLECTION_MAP)) return null;
  return COLLECTION_MAP[resource as ResourceKey];
}

function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { resource } = await context.params;
  const config = getResourceConfig(resource);
  if (!config) {
    return NextResponse.json({ error: "Invalid resource." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = config.schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const payload = { ...parsed.data } as Record<string, unknown>;
  delete payload.id;

  if (resource === "projects") {
    const projectName = String(payload.name || "project");
    const baseSlug = payload.slug
      ? slugify(String(payload.slug))
      : slugify(projectName);
    payload.slug = baseSlug || `project-${Date.now()}`;
  }

  if (resource === "articles") {
    const title = String(payload.title || "article");
    const baseSlug = payload.slug ? slugify(String(payload.slug)) : slugify(title);
    payload.slug = baseSlug || `article-${Date.now()}`;
    if (!payload.reading_time_minutes) {
      payload.reading_time_minutes = estimateReadingMinutes(
        String(payload.content || "")
      );
    }
    if (payload.status === "published" && !payload.published_at) {
      payload.published_at = new Date().toISOString();
    }
  }

  const { data: created, error } = await auth.supabase
    .from(config.table)
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (resource === "projects" && created.is_visible) {
    await recordNotification(auth.supabase, {
      type: "project_published",
      title: "New project published",
      message: `Published project "${created.name}".`,
    });
  } else {
    await recordNotification(auth.supabase, {
      type: "content_saved",
      title: `${config.label} created`,
      message: `Added a new ${config.label.toLowerCase()} entry.`,
    });
  }

  revalidatePath("/");
  revalidatePath("/insights");
  revalidatePath("/admin");
  return NextResponse.json({ data: created }, { status: 201 });
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { resource } = await context.params;
  const config = getResourceConfig(resource);
  if (!config) {
    return NextResponse.json({ error: "Invalid resource." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body.action === "reorder") {
    const parsedReorder = reorderSchema.safeParse(body);
    if (!parsedReorder.success) {
      return NextResponse.json(
        { error: "Invalid reorder payload." },
        { status: 400 }
      );
    }

    for (const item of parsedReorder.data.items) {
      const { error } = await auth.supabase
        .from(config.table)
        .update({ display_order: item.display_order })
        .eq("id", item.id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    revalidatePath("/");
    revalidatePath("/admin");
    return NextResponse.json({ success: true });
  }

  if (!body.id || typeof body.id !== "string") {
    return NextResponse.json(
      { error: "Item id is required for updates." },
      { status: 400 }
    );
  }

  const parsed = config.schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const itemId = String(body.id);

  // Capture previous version for projects & articles (plus other collections)
  const { data: existing } = await auth.supabase
    .from(config.table)
    .select("*")
    .eq("id", itemId)
    .maybeSingle();

  if (existing && (resource === "projects" || resource === "articles")) {
    await recordRevision(auth.supabase, {
      entity_type: resource,
      entity_id: itemId,
      entity_label: String(
        (existing as Record<string, unknown>).name ||
          (existing as Record<string, unknown>).title ||
          config.label
      ),
      snapshot: existing as Record<string, unknown>,
      change_summary: `Previous version of ${config.label.toLowerCase()}`,
    });
  }

  const payload = { ...parsed.data } as Record<string, unknown>;
  delete payload.id;

  if (resource === "projects" && payload.name && !payload.slug) {
    payload.slug = slugify(String(payload.name));
  }

  if (resource === "articles") {
    if (payload.title && !payload.slug) {
      payload.slug = slugify(String(payload.title));
    }
    if (!payload.reading_time_minutes) {
      payload.reading_time_minutes = estimateReadingMinutes(
        String(payload.content || "")
      );
    }
    if (payload.status === "published" && !payload.published_at) {
      payload.published_at = new Date().toISOString();
    }
  }

  const { data: updated, error } = await auth.supabase
    .from(config.table)
    .update(payload)
    .eq("id", itemId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordNotification(auth.supabase, {
    type:
      resource === "projects" && updated.is_visible
        ? "project_published"
        : "content_saved",
    title: `${config.label} updated`,
    message: `Saved updates to ${String(
      updated.name || updated.title || updated.role || updated.category || config.label
    )}.`,
  });

  revalidatePath("/");
  revalidatePath("/insights");
  revalidatePath("/admin");
  return NextResponse.json({ data: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { resource } = await context.params;
  const config = getResourceConfig(resource);
  if (!config) {
    return NextResponse.json({ error: "Invalid resource." }, { status: 404 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Query parameter id is required." },
      { status: 400 }
    );
  }

  const { error } = await auth.supabase
    .from(config.table)
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  revalidatePath("/insights");
  revalidatePath("/admin");
  return NextResponse.json({ success: true });
}
