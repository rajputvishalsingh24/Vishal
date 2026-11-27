"use client";

import React, { useState } from "react";
import {
  Archive,
  BarChart3,
  Check,
  Download,
  Edit3,
  FileArchive,
  History,
  Inbox,
  Mail,
  MousePointerClick,
  Plus,
  RotateCcw,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label, Switch } from "@/components/ui/controls";
import { OPTIONAL_MODULE_LABELS } from "@/lib/seed-data";
import { formatDateTime } from "@/lib/utils";
import {
  FormActionsBar,
  ImageUploadField,
  StringListEditor,
} from "@/components/admin/admin-helpers";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import type {
  AnalyticsSummary,
  Article,
  ContactSubmission,
  ContentRevision,
  CurrentFocus,
  MediaAsset,
  OpportunityStatus,
  OptionalHighlight,
  OptionalModuleType,
} from "@/types/portfolio";

async function saveSingleton<T>(section: string, payload: unknown): Promise<T> {
  const res = await fetch("/api/admin/singletons", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ section, data: payload }),
  });
  const json = (await res.json()) as { data?: T; error?: string };
  if (!res.ok || !json.data) {
    throw new Error(json.error || "Failed to save changes.");
  }
  return json.data;
}

// ============================================================================
// 1. Current Focus Editor ("What I'm Focused On")
// ============================================================================
export function FocusEditor({
  focus,
  onSaved,
  onPreview,
}: {
  focus: CurrentFocus;
  onSaved: (next: CurrentFocus) => void;
  onPreview: () => void;
}) {
  const [form, setForm] = useState<CurrentFocus>(focus);
  const [saving, setSaving] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(focus);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await saveSingleton<CurrentFocus>("current_focus", form);
      onSaved(updated);
      toast.success("Current focus section updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save focus.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Show &quot;What I&apos;m Focused On&quot; Section
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Display your current priorities on the public homepage.
              </p>
            </div>
            <Switch
              checked={form.is_visible}
              onCheckedChange={(is_visible) => setForm({ ...form, is_visible })}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Section Heading</Label>
            <Input
              value={form.section_title}
              onChange={(e) =>
                setForm({ ...form, section_title: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Subtitle</Label>
            <Input
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>

          <StringListEditor
            label="Current Focus Items"
            items={form.items}
            onChange={(items) => setForm({ ...form, items })}
            placeholder="Add a priority or focus area..."
          />

          <FormActionsBar
            saving={saving}
            dirty={dirty}
            onCancel={() => setForm(focus)}
            onPreview={onPreview}
          />
        </form>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// 2. Opportunity Status Editor
// ============================================================================
export function OpportunityStatusEditor({
  status,
  onSaved,
  onPreview,
}: {
  status: OpportunityStatus;
  onSaved: (next: OpportunityStatus) => void;
  onPreview: () => void;
}) {
  const [form, setForm] = useState<OpportunityStatus>(status);
  const [saving, setSaving] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(status);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await saveSingleton<OpportunityStatus>(
        "opportunity_status",
        {
          ...form,
          availability_end_date: form.availability_end_date || null,
        }
      );
      onSaved(updated);
      toast.success("Opportunity status updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save status.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Enable Opportunity Status Card
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Automatically hides after the Availability End Date passes, or
                toggle off manually anytime.
              </p>
            </div>
            <Switch
              checked={form.is_enabled}
              onCheckedChange={(is_enabled) => setForm({ ...form, is_enabled })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Status Headline</Label>
              <Input
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Opportunity Type</Label>
              <Input
                value={form.opportunity_type}
                onChange={(e) =>
                  setForm({ ...form, opportunity_type: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Professional Tagline</Label>
            <Input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Availability Dates Label</Label>
              <Input
                value={form.availability_dates}
                onChange={(e) =>
                  setForm({ ...form, availability_dates: e.target.value })
                }
                placeholder="April – September 2027"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Auto-Expire After Date (YYYY-MM-DD)</Label>
              <Input
                type="date"
                value={form.availability_end_date || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    availability_end_date: e.target.value || null,
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Preferred Roles</Label>
            <Input
              value={form.preferred_roles}
              onChange={(e) =>
                setForm({ ...form, preferred_roles: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Preferred Industries</Label>
            <Input
              value={form.preferred_industries}
              onChange={(e) =>
                setForm({ ...form, preferred_industries: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Short Description</Label>
            <Textarea
              rows={3}
              value={form.short_description}
              onChange={(e) =>
                setForm({ ...form, short_description: e.target.value })
              }
              required
            />
          </div>

          <FormActionsBar
            saving={saving}
            dirty={dirty}
            onCancel={() => setForm(status)}
            onPreview={onPreview}
          />
        </form>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// 3. Articles Manager ("Notes, Ideas & Insights")
// ============================================================================
export function ArticlesManager({
  items,
  onChange,
  onAssetUploaded,
  onPreview,
}: {
  items: Article[];
  onChange: (next: Article[]) => void;
  onAssetUploaded: (asset: MediaAsset) => void;
  onPreview: () => void;
}) {
  const [editing, setEditing] = useState<Article | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setIsNew(true);
    setEditing({
      id: "",
      slug: "",
      title: "",
      excerpt: "",
      content: "",
      cover_image_url: null,
      category: "Product Management",
      tags: [],
      status: "draft",
      published_at: new Date().toISOString().slice(0, 10),
      reading_time_minutes: 3,
      is_featured: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/collections/articles", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          published_at: editing.published_at
            ? new Date(editing.published_at).toISOString()
            : null,
        }),
      });
      const json = (await res.json()) as { data?: Article; error?: string };
      if (!res.ok || !json.data) {
        toast.error(json.error || "Could not save article.");
        return;
      }
      const next = isNew
        ? [json.data, ...items]
        : items.map((a) => (a.id === json.data!.id ? json.data! : a));
      onChange(next);
      setEditing(null);
      toast.success(
        json.data.status === "published"
          ? "Article published."
          : "Draft saved."
      );
    } catch {
      toast.error("Failed to save article.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/collections/articles?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        toast.error("Failed to delete article.");
        return;
      }
      onChange(items.filter((a) => a.id !== id));
      toast.success("Article deleted.");
    } catch {
      toast.error("Delete failed.");
    }
  };

  if (editing) {
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            {isNew ? "Write New Article" : `Edit: ${editing.title}`}
          </h3>
          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <ImageUploadField
              label="Cover Image (Optional)"
              value={editing.cover_image_url}
              category="other"
              onChange={(cover_image_url) =>
                setEditing({ ...editing, cover_image_url })
              }
              onAssetUploaded={onAssetUploaded}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Article Title</Label>
                <Input
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Category</Label>
                <Input
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  placeholder="e.g. Product Management, Strategy, AI"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Status</Label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as "draft" | "published",
                    })
                  }
                  className="flex h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="draft">Draft (Hidden from public)</option>
                  <option value="published">Published (Live)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label>Publication Date</Label>
                <Input
                  type="date"
                  value={
                    editing.published_at
                      ? editing.published_at.slice(0, 10)
                      : ""
                  }
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      published_at: e.target.value || null,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Short Summary / Excerpt</Label>
              <Textarea
                rows={2}
                value={editing.excerpt}
                onChange={(e) =>
                  setEditing({ ...editing, excerpt: e.target.value })
                }
                placeholder="Concise 1–2 sentence overview shown on cards..."
              />
            </div>

            <RichTextEditor
              label="Article Content (Supports Headings, Lists, Quotes, Links & Images)"
              value={editing.content}
              onChange={(content) => setEditing({ ...editing, content })}
              onAssetUploaded={onAssetUploaded}
            />

            <StringListEditor
              label="Tags"
              items={editing.tags}
              onChange={(tags) => setEditing({ ...editing, tags })}
              placeholder="e.g. product-discovery"
            />

            <FormActionsBar
              saving={saving}
              dirty
              onCancel={() => setEditing(null)}
              onPreview={onPreview}
            />
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-secondary)]">
          Manage &quot;Notes, Ideas &amp; Insights&quot;. The public section
          stays hidden until at least one article is published.
        </p>
        <Button size="sm" onClick={startNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          New Article
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-[var(--text-muted)]">
            No articles created yet. Click &quot;New Article&quot; when you are
            ready to publish your first note or insight.
          </CardContent>
        </Card>
      ) : (
        items.map((article) => (
          <Card key={article.id}>
            <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    {article.title}
                  </h3>
                  <Badge
                    variant={
                      article.status === "published" ? "success" : "amber"
                    }
                  >
                    {article.status === "published" ? "Published" : "Draft"}
                  </Badge>
                  <Badge variant="outline">{article.category}</Badge>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  /insights/{article.slug} · Updated{" "}
                  {formatDateTime(article.updated_at)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsNew(false);
                    setEditing(article);
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleDelete(article.id)}
                  className="text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

// ============================================================================
// 4. Optional Highlights Manager (Certifications, Achievements, etc.)
// ============================================================================
export function OptionalHighlightsManager({
  items,
  onChange,
  onPreview,
}: {
  items: OptionalHighlight[];
  onChange: (next: OptionalHighlight[]) => void;
  onPreview: () => void;
}) {
  const [editing, setEditing] = useState<OptionalHighlight | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setIsNew(true);
    setEditing({
      id: "",
      module_type: "certification",
      title: "",
      issuer_or_org: "",
      date_label: "",
      description: "",
      credential_url: null,
      image_url: null,
      display_order: items.length + 1,
      is_visible: true,
      updated_at: new Date().toISOString(),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/collections/optional_highlights", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = (await res.json()) as {
        data?: OptionalHighlight;
        error?: string;
      };
      if (!res.ok || !json.data) {
        toast.error(json.error || "Could not save item.");
        return;
      }
      const next = isNew
        ? [...items, json.data]
        : items.map((i) => (i.id === json.data!.id ? json.data! : i));
      onChange(next);
      setEditing(null);
      toast.success("Highlight saved.");
    } catch {
      toast.error("Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/collections/optional_highlights?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        toast.error("Delete failed.");
        return;
      }
      onChange(items.filter((i) => i.id !== id));
      toast.success("Item deleted.");
    } catch {
      toast.error("Delete failed.");
    }
  };

  if (editing) {
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            {isNew ? "Add Highlight Entry" : `Edit: ${editing.title}`}
          </h3>
          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Module Type</Label>
                <select
                  value={editing.module_type}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      module_type: e.target.value as OptionalModuleType,
                    })
                  }
                  className="flex h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {Object.entries(OPTIONAL_MODULE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Date / Year</Label>
                <Input
                  value={editing.date_label}
                  onChange={(e) =>
                    setEditing({ ...editing, date_label: e.target.value })
                  }
                  placeholder="e.g. Oct 2026"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Issuer / Organisation</Label>
                <Input
                  value={editing.issuer_or_org}
                  onChange={(e) =>
                    setEditing({ ...editing, issuer_or_org: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                rows={3}
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Reference / Credential URL (Optional)</Label>
              <Input
                value={editing.credential_url || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    credential_url: e.target.value || null,
                  })
                }
                placeholder="https://..."
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3.5">
              <span className="text-sm font-medium">
                Visible on public site
              </span>
              <Switch
                checked={editing.is_visible}
                onCheckedChange={(is_visible) =>
                  setEditing({ ...editing, is_visible })
                }
              />
            </div>

            <FormActionsBar
              saving={saving}
              dirty
              onCancel={() => setEditing(null)}
              onPreview={onPreview}
            />
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-secondary)]">
          Add genuine Certifications, Achievements, Workshops, Case
          Competitions, Volunteering, or Recommendations. Empty modules never
          appear publicly.
        </p>
        <Button size="sm" onClick={startNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Entry
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-[var(--text-muted)]">
            No optional highlights added yet. The public section remains hidden
            until you add genuine entries.
          </CardContent>
        </Card>
      ) : (
        items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">
                    {OPTIONAL_MODULE_LABELS[item.module_type] ||
                      item.module_type}
                  </Badge>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  {!item.is_visible && <Badge variant="amber">Hidden</Badge>}
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  {item.issuer_or_org}
                  {item.date_label ? ` · ${item.date_label}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsNew(false);
                    setEditing(item);
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleDelete(item.id)}
                  className="text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

// ============================================================================
// 5. Contact Submissions Inbox
// ============================================================================
export function SubmissionsInboxPanel({
  items,
  onChange,
}: {
  items: ContactSubmission[];
  onChange: (next: ContactSubmission[]) => void;
}) {
  const [filter, setFilter] = useState<"all" | "unread" | "archived">("all");

  const visible =
    filter === "all"
      ? items.filter((i) => i.status !== "archived")
      : items.filter((i) => i.status === filter);

  const updateStatus = async (
    id: string,
    status: "unread" | "read" | "archived"
  ) => {
    try {
      const res = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        toast.error("Could not update status.");
        return;
      }
      onChange(items.map((i) => (i.id === id ? { ...i, status } : i)));
      toast.success(`Marked as ${status}.`);
    } catch {
      toast.error("Update failed.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/submissions?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        toast.error("Delete failed.");
        return;
      }
      onChange(items.filter((i) => i.id !== id));
      toast.success("Submission deleted.");
    } catch {
      toast.error("Delete failed.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["all", "unread", "archived"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === tab
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
              }`}
            >
              {tab === "all" ? "Active Inbox" : tab}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Only you can view submitted messages.
        </p>
      </div>

      {visible.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <Inbox className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              No messages in this view yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        visible.map((sub) => (
          <Card
            key={sub.id}
            className={
              sub.status === "unread" ? "border-[var(--accent)]/40" : ""
            }
          >
            <CardContent className="space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      {sub.name}
                    </h3>
                    <Badge variant="accent">{sub.purpose}</Badge>
                    {sub.status === "unread" && (
                      <Badge variant="success">New</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {sub.email}
                    {sub.organisation ? ` · ${sub.organisation}` : ""} ·{" "}
                    {formatDateTime(sub.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <a href={`mailto:${sub.email}?subject=Re: ${encodeURIComponent(sub.purpose)}`}>
                    <Button size="sm" variant="outline" className="gap-1.5">
                      <Mail className="h-3.5 w-3.5" />
                      Reply
                    </Button>
                  </a>
                  {sub.status === "unread" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateStatus(sub.id, "read")}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark Read
                    </Button>
                  )}
                  {sub.status !== "archived" && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => updateStatus(sub.id, "archived")}
                      title="Archive"
                    >
                      <Archive className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(sub.id)}
                    className="text-red-500 hover:bg-red-500/10"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/45 p-3.5 text-sm leading-relaxed text-[var(--text-primary)]">
                {sub.message}
              </p>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

// ============================================================================
// 6. Privacy-Conscious Analytics Panel
// ============================================================================
export function AnalyticsPanel({
  analytics,
}: {
  analytics: AnalyticsSummary;
}) {
  const maxTrend = Math.max(1, ...analytics.dailyTrend.map((d) => d.count));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 px-4 py-3 text-xs text-[var(--text-secondary)]">
        Privacy-conscious analytics: counts only real recorded events using
        cookie-free daily visitor hashes. Zero third-party trackers or
        fabricated numbers.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span>Total Visits</span>
              <BarChart3 className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <p className="mt-3 text-2xl font-bold text-[var(--text-primary)]">
              {analytics.totalVisits}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span>Unique Daily Visitors</span>
              <Users className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <p className="mt-3 text-2xl font-bold text-[var(--text-primary)]">
              {analytics.uniqueVisitors}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span>CV Downloads</span>
              <MousePointerClick className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <p className="mt-3 text-2xl font-bold text-[var(--text-primary)]">
              {analytics.cvDownloads}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span>Contact Submissions</span>
              <Inbox className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <p className="mt-3 text-2xl font-bold text-[var(--text-primary)]">
              {analytics.contactSubmissions}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Daily Trend Bar Chart */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Daily Page Visits (Last 14 Active Days)
          </h3>
          {analytics.dailyTrend.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--text-muted)]">
              No visits recorded yet. Traffic will appear here as visitors
              explore your live site.
            </p>
          ) : (
            <div className="mt-6 flex h-40 items-end gap-2">
              {analytics.dailyTrend.map((d) => (
                <div
                  key={d.date}
                  className="flex flex-1 flex-col items-center gap-1.5"
                >
                  <span className="font-mono-meta text-[10px] text-[var(--text-muted)]">
                    {d.count}
                  </span>
                  <div
                    className="w-full max-w-[36px] rounded-t-lg bg-[var(--accent)]/85 transition-all"
                    style={{
                      height: `${Math.max(8, (d.count / maxTrend) * 100)}%`,
                    }}
                    title={`${d.date}: ${d.count} visits`}
                  />
                  <span className="font-mono-meta text-[10px] text-[var(--text-muted)]">
                    {d.date.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Breakdowns */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Most Visited Pages
            </h3>
            {analytics.topPages.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--text-muted)]">No data yet.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {analytics.topPages.map((p) => (
                  <li
                    key={p.path}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="truncate font-mono-meta text-[var(--text-secondary)]">
                      {p.path}
                    </span>
                    <Badge variant="default">{p.count}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Most Viewed Projects
            </h3>
            {analytics.topProjects.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--text-muted)]">No data yet.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {analytics.topProjects.map((p) => (
                  <li
                    key={p.slug}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="truncate text-[var(--text-secondary)]">
                      {p.slug}
                    </span>
                    <Badge variant="accent">{p.count}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Traffic Sources
            </h3>
            {analytics.trafficSources.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--text-muted)]">No data yet.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {analytics.trafficSources.map((s) => (
                  <li
                    key={s.source}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="truncate text-[var(--text-secondary)]">
                      {s.source}
                    </span>
                    <Badge variant="outline">{s.count}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// 7. Content History & Website Backup Panel
// ============================================================================
export function HistoryBackupPanel({
  revisions,
  onRestored,
}: {
  revisions: ContentRevision[];
  onRestored: () => void;
}) {
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const handleRestore = async (revisionId: string) => {
    setRestoringId(revisionId);
    try {
      const res = await fetch("/api/admin/revisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revisionId }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || "Could not restore version.");
        return;
      }
      toast.success("Earlier version restored successfully.");
      onRestored();
    } catch {
      toast.error("Restore failed.");
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Backup Export */}
      <Card>
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Website Backup &amp; Portability
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Export all portfolio content and metadata as JSON, or download a
              complete ZIP archive including your uploaded media assets.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a href="/api/admin/backup?format=json">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </Button>
            </a>
            <a href="/api/admin/backup?format=zip">
              <Button size="sm" className="gap-1.5">
                <FileArchive className="h-3.5 w-3.5" />
                Download Backup ZIP
              </Button>
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Content History */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--accent)]" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Content Version History
            </h3>
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Every update to Profile, About, Focus, Opportunity Status, Projects,
            Articles, and Settings records a snapshot you can restore anytime.
          </p>

          {revisions.length === 0 ? (
            <p className="mt-6 text-sm text-[var(--text-muted)]">
              No historical revisions recorded yet. Future edits will appear
              here automatically.
            </p>
          ) : (
            <div className="mt-5 space-y-2.5">
              {revisions.map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/40 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{rev.entity_type}</Badge>
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {rev.entity_label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {rev.change_summary} · Saved{" "}
                      {formatDateTime(rev.created_at)}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={restoringId === rev.id}
                    onClick={() => handleRestore(rev.id)}
                    className="gap-1.5 self-start sm:self-center"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {restoringId === rev.id ? "Restoring..." : "Restore"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
