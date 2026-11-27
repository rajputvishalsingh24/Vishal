import type { SupabaseClient } from "@supabase/supabase-js";
import type { NotificationType } from "@/types/portfolio";

export async function recordRevision(
  supabase: SupabaseClient,
  params: {
    entity_type: string;
    entity_id: string;
    entity_label: string;
    snapshot: Record<string, unknown>;
    change_summary?: string;
  }
) {
  try {
    await supabase.from("content_revisions").insert({
      entity_type: params.entity_type,
      entity_id: params.entity_id,
      entity_label: params.entity_label,
      snapshot: params.snapshot,
      change_summary: params.change_summary ?? "Updated from Admin Dashboard",
    });
  } catch {
    // Non-blocking audit trail
  }
}

export async function recordNotification(
  supabase: SupabaseClient,
  params: {
    type: NotificationType;
    title: string;
    message: string;
  }
) {
  try {
    await supabase.from("admin_notifications").insert({
      type: params.type,
      title: params.title,
      message: params.message,
      is_read: false,
    });
  } catch {
    // Non-blocking notification
  }
}
