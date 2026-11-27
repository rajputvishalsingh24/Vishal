import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { recordNotification } from "@/lib/admin-audit";
import type { MediaCategory } from "@/types/portfolio";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

const ALLOWED_CATEGORIES = new Set<MediaCategory>([
  "profile",
  "project",
  "logo",
  "certificate",
  "cv",
  "other",
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;
const BUCKET_NAME = "portfolio-media";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const formData = await request.formData();
  const file = formData.get("file");
  const rawCategory = String(formData.get("category") || "other") as MediaCategory;
  const altText = String(formData.get("alt_text") || "").trim();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "A file is required." }, { status: 400 });
  }

  const category: MediaCategory = ALLOWED_CATEGORIES.has(rawCategory)
    ? rawCategory
    : "other";

  const isPdf = file.type === "application/pdf";
  const isImage = ALLOWED_IMAGE_TYPES.has(file.type);

  if (category === "cv") {
    if (!isPdf) {
      return NextResponse.json(
        { error: "CV uploads must be a PDF file." },
        { status: 400 }
      );
    }
    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: "CV PDF must be 10 MB or smaller." },
        { status: 400 }
      );
    }
  } else if (!isImage && !isPdf) {
    return NextResponse.json(
      {
        error:
          "Unsupported file format. Upload JPEG, PNG, WebP, SVG, or PDF files.",
      },
      { status: 400 }
    );
  } else if (isImage && file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Image uploads must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  const safeName = file.name
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-");
  const storagePath = `${category}/${Date.now()}-${safeName}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await auth.supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);

  const { data: asset, error: dbError } = await auth.supabase
    .from("media_assets")
    .insert({
      name: file.name,
      category,
      storage_path: storagePath,
      public_url: publicUrl,
      mime_type: file.type,
      size_bytes: file.size,
      alt_text: altText || file.name,
      is_public: true,
    })
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  const autoLink = String(formData.get("auto_link") || "true") === "true";
  if (autoLink && (category === "profile" || category === "cv")) {
    const { data: existingProfile } = await auth.supabase
      .from("profile")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (existingProfile?.id) {
      const nowIso = new Date().toISOString();
      const updateFields =
        category === "profile"
          ? { profile_image_url: publicUrl }
          : { cv_url: publicUrl, cv_filename: file.name, cv_updated_at: nowIso };

      await auth.supabase
        .from("profile")
        .update(updateFields)
        .eq("id", existingProfile.id);
    }

    if (category === "cv") {
      await recordNotification(auth.supabase, {
        type: "cv_replaced",
        title: "Resume / CV replaced",
        message: `Uploaded new CV "${file.name}" and updated public download link.`,
      });
    }
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return NextResponse.json({ data: asset }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Asset id is required." },
      { status: 400 }
    );
  }

  const { data: asset, error: fetchError } = await auth.supabase
    .from("media_assets")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!asset) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }

  if (asset.storage_path) {
    await auth.supabase.storage.from(BUCKET_NAME).remove([asset.storage_path]);
  }

  const { error: deleteError } = await auth.supabase
    .from("media_assets")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return NextResponse.json({ success: true });
}
