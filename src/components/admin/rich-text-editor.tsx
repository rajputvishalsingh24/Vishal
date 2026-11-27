"use client";

import React, { useRef, useState } from "react";
import {
  Bold,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  Loader2,
  Quote,
} from "lucide-react";
import { toast } from "sonner";
import { RichContentRenderer } from "@/components/portfolio/rich-content-renderer";
import { Label } from "@/components/ui/controls";
import type { MediaAsset } from "@/types/portfolio";

export function RichTextEditor({
  label,
  value,
  onChange,
  onAssetUploaded,
  rows = 12,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  onAssetUploaded?: (asset: MediaAsset) => void;
  rows?: number;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState(false);

  const insertSnippet = (before: string, after = "", placeholder = "") => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", "other");
      formData.append("auto_link", "false");
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { data?: MediaAsset; error?: string };
      if (!res.ok || !json.data) {
        toast.error(json.error || "Image upload failed.");
        return;
      }
      onAssetUploaded?.(json.data);
      insertSnippet(`\n![${file.name}](${json.data.public_url})\n`);
      toast.success("Image uploaded and inserted.");
    } catch {
      toast.error("Failed to upload image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label>{label}</Label>
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
          <button
            type="button"
            onClick={() => setMode("write")}
            className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              mode === "write"
                ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-2xs"
                : "text-[var(--text-muted)]"
            }`}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              mode === "preview"
                ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-2xs"
                : "text-[var(--text-muted)]"
            }`}
          >
            <Eye className="h-3 w-3" />
            Preview
          </button>
        </div>
      </div>

      {mode === "write" ? (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex flex-wrap items-center gap-1 border-b border-[var(--border)] bg-[var(--surface-muted)]/60 px-2.5 py-2">
            <button
              type="button"
              onClick={() => insertSnippet("\n## ", "", "Section Heading")}
              title="Heading 2"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              <Heading2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("\n### ", "", "Subheading")}
              title="Heading 3"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              <Heading3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("**", "**", "bold text")}
              title="Bold"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("*", "*", "italic text")}
              title="Italic"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              <Italic className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("\n- ", "", "List item")}
              title="Bullet List"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("\n> ", "", "Key takeaway")}
              title="Blockquote"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              <Quote className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                insertSnippet("[", "](https://example.com)", "link text")
              }
              title="Insert Link"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              <LinkIcon className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              className="hidden"
              onChange={handleImageUpload}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Upload & Insert Image"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              Image
            </button>
          </div>

          <textarea
            ref={textareaRef}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Write with headings (##), bullet lists (-), links, and uploaded images..."
            className="w-full resize-y bg-transparent p-4 text-sm leading-relaxed text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      ) : (
        <div className="min-h-[260px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          {value.trim() ? (
            <RichContentRenderer content={value} />
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              Nothing to preview yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
