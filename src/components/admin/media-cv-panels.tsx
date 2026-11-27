"use client";

import React, { useRef, useState } from "react";
import { Copy, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBytes, formatDateTime } from "@/lib/utils";
import type { MediaAsset, MediaCategory } from "@/types/portfolio";

const CATEGORY_FILTERS: Array<{ value: "all" | MediaCategory; label: string }> = [
  { value: "all", label: "All Assets" },
  { value: "profile", label: "Photographs" },
  { value: "project", label: "Project Screenshots" },
  { value: "logo", label: "Company Logos" },
  { value: "certificate", label: "Certificates" },
];

export function MediaLibraryPanel({
  assets,
  onAssetsChange,
}: {
  assets: MediaAsset[];
  onAssetsChange: (next: MediaAsset[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<"all" | MediaCategory>("all");
  const [uploadCategory, setUploadCategory] = useState<MediaCategory>("project");
  const [uploading, setUploading] = useState(false);

  const visibleAssets =
    filter === "all" ? assets : assets.filter((a) => a.category === filter);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", uploadCategory);
      formData.append("auto_link", "false");

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { data?: MediaAsset; error?: string };
      if (!res.ok || !json.data) {
        toast.error(json.error || "Upload failed.");
        return;
      }

      onAssetsChange([json.data, ...assets]);
      toast.success("Asset uploaded to Media Library.");
    } catch {
      toast.error("Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/media?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || "Delete failed.");
        return;
      }
      onAssetsChange(assets.filter((a) => a.id !== id));
      toast.success("Asset deleted.");
    } catch {
      toast.error("Could not delete asset.");
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Asset URL copied.");
    } catch {
      toast.error("Could not copy URL.");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Upload Media Asset
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Supports JPEG, PNG, WebP, SVG (max 5 MB) and PDF (max 10 MB).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={uploadCategory}
              onChange={(e) =>
                setUploadCategory(e.target.value as MediaCategory)
              }
              className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
            >
              <option value="profile">Profile Photo</option>
              <option value="project">Project Screenshot</option>
              <option value="logo">Company Logo</option>
              <option value="certificate">Certificate</option>
              <option value="other">Other</option>
            </select>

            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf"
              className="hidden"
              onChange={handleUpload}
            />
            <Button
              size="sm"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploading ? "Uploading..." : "Upload File"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_FILTERS.map((cat) => (
          <button
            key={cat.value}
            type="button"
            onClick={() => setFilter(cat.value)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === cat.value
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {visibleAssets.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-[var(--text-muted)]">
            No uploaded assets in this category yet. Upload images or PDFs above.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleAssets.map((asset) => (
            <Card key={asset.id} className="overflow-hidden">
              <div className="flex h-40 items-center justify-center border-b border-[var(--border)] bg-[var(--surface-muted)]">
                {asset.mime_type.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.public_url}
                    alt={asset.alt_text || asset.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-[var(--text-muted)]">
                    <FileText className="h-10 w-10 text-[var(--accent)]" />
                    <span className="text-xs font-medium">PDF Document</span>
                  </div>
                )}
              </div>
              <CardContent className="space-y-3 p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {asset.name}
                    </p>
                    <Badge variant="default" className="capitalize">
                      {asset.category}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    {formatBytes(asset.size_bytes)} ·{" "}
                    {formatDateTime(asset.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 gap-1.5"
                    onClick={() => handleCopyUrl(asset.public_url)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy URL
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(asset.id)}
                    className="text-red-500 hover:bg-red-500/10"
                    aria-label="Delete asset"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
