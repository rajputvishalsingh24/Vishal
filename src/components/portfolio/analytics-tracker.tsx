"use client";

import { useEffect } from "react";
import type { AnalyticsEventType } from "@/types/portfolio";

export function AnalyticsTracker({
  eventType = "page_view",
  path,
  entitySlug = "",
}: {
  eventType?: AnalyticsEventType;
  path: string;
  entitySlug?: string;
}) {
  useEffect(() => {
    let referrerHost = "direct";
    try {
      if (document.referrer) {
        const ref = new URL(document.referrer);
        if (ref.hostname && ref.hostname !== window.location.hostname) {
          referrerHost = ref.hostname;
        }
      }
    } catch {
      referrerHost = "direct";
    }

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: eventType,
        path,
        entity_slug: entitySlug,
        referrer_host: referrerHost,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [eventType, path, entitySlug]);

  return null;
}
