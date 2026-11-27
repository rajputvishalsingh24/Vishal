"use client";

import React, { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label, Switch } from "@/components/ui/controls";
import {
  FormActionsBar,
  ImageUploadField,
  StringListEditor,
} from "@/components/admin/admin-helpers";
import type {
  EducationItem,
  Experience,
  InterestItem,
  MediaAsset,
  Project,
  ProjectStatus,
  SkillCategory,
} from "@/types/portfolio";

type ResourceName =
  | "experiences"
  | "projects"
  | "skills"
  | "education"
  | "interests";

async function saveCollectionItem<T extends { id: string }>(
  resource: ResourceName,
  item: Partial<T>,
  isNew: boolean
): Promise<T> {
  const res = await fetch(`/api/admin/collections/${resource}`, {
    method: isNew ? "POST" : "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  const json = (await res.json()) as { data?: T; error?: string };
  if (!res.ok || !json.data) {
    throw new Error(json.error || `Failed to save ${resource}.`);
  }
  return json.data;
}

async function deleteCollectionItem(resource: ResourceName, id: string) {
  const res = await fetch(
    `/api/admin/collections/${resource}?id=${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
  const json = (await res.json()) as { error?: string };
  if (!res.ok) {
    throw new Error(json.error || `Failed to delete item.`);
  }
}

async function reorderCollectionItems<T extends { id: string; display_order: number }>(
  resource: ResourceName,
  items: T[],
  index: number,
  direction: -1 | 1
): Promise<T[]> {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= items.length) return items;

  const reordered = [...items];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, moved);

  const normalized = reordered.map((item, idx) => ({
    ...item,
    display_order: idx + 1,
  }));

  const res = await fetch(`/api/admin/collections/${resource}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "reorder",
      items: normalized.map((i) => ({ id: i.id, display_order: i.display_order })),
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to save order.");
  }
  return normalized;
}

// ============================================================================
// 1. Experience Manager
// ============================================================================
export function ExperienceManager({
  items,
  onChange,
  onAssetUploaded,
  onPreview,
}: {
  items: Experience[];
  onChange: (next: Experience[]) => void;
  onAssetUploaded: (asset: MediaAsset) => void;
  onPreview: () => void;
}) {
  const [editing, setEditing] = useState<Experience | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setIsNew(true);
    setEditing({
      id: "",
      organization: "",
      role: "",
      duration: "",
      location: "",
      description: "",
      responsibilities: [],
      logo_url: null,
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
      const saved = await saveCollectionItem<Experience>(
        "experiences",
        editing,
        isNew
      );
      const next = isNew
        ? [...items, saved]
        : items.map((i) => (i.id === saved.id ? saved : i));
      onChange(next);
      setEditing(null);
      toast.success(isNew ? "Experience added." : "Experience updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCollectionItem("experiences", id);
      onChange(items.filter((i) => i.id !== id));
      toast.success("Experience deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    try {
      const next = await reorderCollectionItems("experiences", items, idx, dir);
      onChange(next);
      toast.success("Experience order updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reorder failed.");
    }
  };

  if (editing) {
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            {isNew ? "Add New Experience" : `Edit: ${editing.organization}`}
          </h3>
          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <ImageUploadField
              label="Organisation Logo (Optional)"
              value={editing.logo_url}
              category="logo"
              onChange={(logo_url) => setEditing({ ...editing, logo_url })}
              onAssetUploaded={onAssetUploaded}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Organisation</Label>
                <Input
                  value={editing.organization}
                  onChange={(e) =>
                    setEditing({ ...editing, organization: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Role / Designation</Label>
                <Input
                  value={editing.role}
                  onChange={(e) =>
                    setEditing({ ...editing, role: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Duration</Label>
                <Input
                  value={editing.duration}
                  onChange={(e) =>
                    setEditing({ ...editing, duration: e.target.value })
                  }
                  placeholder="e.g. Present or May 2026 – Jul 2026"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Location</Label>
                <Input
                  value={editing.location}
                  onChange={(e) =>
                    setEditing({ ...editing, location: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Summary Description</Label>
              <Textarea
                rows={3}
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                required
              />
            </div>

            <StringListEditor
              label="Responsibilities & Contributions"
              items={editing.responsibilities}
              onChange={(responsibilities) =>
                setEditing({ ...editing, responsibilities })
              }
              placeholder="Add responsibility bullet..."
            />

            <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3.5">
              <span className="text-sm font-medium">
                Visible on public website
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
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          Manage internships and professional roles shown in your timeline.
        </p>
        <Button size="sm" onClick={startNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Experience
        </Button>
      </div>

      {items.map((exp, idx) => (
        <Card key={exp.id}>
          <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {exp.role}
                </h3>
                <Badge variant="accent">{exp.duration}</Badge>
                {!exp.is_visible && <Badge variant="amber">Hidden</Badge>}
              </div>
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                {exp.organization}
              </p>
              <p className="line-clamp-2 text-xs text-[var(--text-muted)]">
                {exp.description}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                size="icon"
                variant="ghost"
                disabled={idx === 0}
                onClick={() => handleMove(idx, -1)}
                aria-label="Move up"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={idx === items.length - 1}
                onClick={() => handleMove(idx, 1)}
                aria-label="Move down"
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsNew(false);
                  setEditing(exp);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => handleDelete(exp.id)}
                className="text-red-500 hover:bg-red-500/10"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ============================================================================
// 2. Projects Manager
// ============================================================================
const PROJECT_STATUSES: ProjectStatus[] = [
  "Concept",
  "Prototype",
  "MVP",
  "Prototype / MVP",
  "Concept to Prototype",
];

export function ProjectsManager({
  items,
  onChange,
  onAssetUploaded,
  onPreview,
}: {
  items: Project[];
  onChange: (next: Project[]) => void;
  onAssetUploaded: (asset: MediaAsset) => void;
  onPreview: () => void;
}) {
  const [editing, setEditing] = useState<Project | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const startNew = () => {
    setIsNew(true);
    setEditing({
      id: "",
      slug: "",
      name: "",
      category: "",
      status: "Prototype / MVP",
      short_description: "",
      overview: "",
      problem_statement: "",
      target_users: "",
      problem_research: "",
      proposed_solution: "",
      my_contribution: [],
      product_strategy: "",
      user_journey: [],
      mvp_scope: "",
      mvp_features: [],
      prioritisation_notes: "",
      key_outputs: [],
      gallery_images: [],
      challenges_learnings: [],
      disclaimer: "",
      image_url: null,
      live_url: null,
      repo_url: null,
      is_featured: true,
      is_visible: true,
      display_order: items.length + 1,
      updated_at: new Date().toISOString(),
    });
  };

  const handleGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setGalleryUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", "project");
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
      onAssetUploaded(json.data);
      setEditing({
        ...editing,
        gallery_images: [
          ...(editing.gallery_images ?? []),
          {
            url: json.data.public_url,
            caption: file.name.replace(/\.[^.]+$/, ""),
            category: "Prototype",
          },
        ],
      });
      toast.success("Screenshot added to case study gallery.");
    } catch {
      toast.error("Failed to upload screenshot.");
    } finally {
      setGalleryUploading(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const saved = await saveCollectionItem<Project>(
        "projects",
        editing,
        isNew
      );
      const next = isNew
        ? [...items, saved]
        : items.map((i) => (i.id === saved.id ? saved : i));
      onChange(next);
      setEditing(null);
      toast.success(isNew ? "Project created." : "Project updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const quickToggle = async (
    proj: Project,
    field: "is_visible" | "is_featured"
  ) => {
    try {
      const updated = await saveCollectionItem<Project>(
        "projects",
        { ...proj, [field]: !proj[field] },
        false
      );
      onChange(items.map((i) => (i.id === updated.id ? updated : i)));
      toast.success("Project updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCollectionItem("projects", id);
      onChange(items.filter((i) => i.id !== id));
      toast.success("Project deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    try {
      const next = await reorderCollectionItems("projects", items, idx, dir);
      onChange(next);
      toast.success("Project order updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reorder failed.");
    }
  };

  if (editing) {
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            {isNew ? "Add New Project" : `Edit: ${editing.name}`}
          </h3>
          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <ImageUploadField
              label="Project Screenshot / Cover Image"
              value={editing.image_url}
              category="project"
              onChange={(image_url) => setEditing({ ...editing, image_url })}
              onAssetUploaded={onAssetUploaded}
              helperText="Upload a product wireframe, mockup, or prototype screenshot."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Project Name</Label>
                <Input
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Project Status</Label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as ProjectStatus,
                    })
                  }
                  className="flex h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Category Tags</Label>
              <Input
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                placeholder="e.g. Product Strategy | B2B Marketplace | Supply Chain"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Short Description (Card Summary)</Label>
              <Textarea
                rows={2}
                value={editing.short_description}
                onChange={(e) =>
                  setEditing({ ...editing, short_description: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>01. Project Introduction / Overview</Label>
              <Textarea
                rows={3}
                value={editing.overview}
                onChange={(e) =>
                  setEditing({ ...editing, overview: e.target.value })
                }
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>02. Problem Statement</Label>
                <Textarea
                  rows={3}
                  value={editing.problem_statement}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      problem_statement: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>03. Target Users</Label>
                <Textarea
                  rows={3}
                  value={editing.target_users}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      target_users: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>04. Problem Research &amp; Understanding</Label>
                <Textarea
                  rows={3}
                  value={editing.problem_research}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      problem_research: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>05. Proposed Solution</Label>
                <Textarea
                  rows={3}
                  value={editing.proposed_solution}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      proposed_solution: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <StringListEditor
              label="06. My Role & Contribution"
              items={editing.my_contribution}
              onChange={(my_contribution) =>
                setEditing({ ...editing, my_contribution })
              }
              placeholder="Add contribution..."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>07. Product Strategy</Label>
                <Textarea
                  rows={3}
                  value={editing.product_strategy}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      product_strategy: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>09. MVP Scope</Label>
                <Textarea
                  rows={3}
                  value={editing.mvp_scope}
                  onChange={(e) =>
                    setEditing({ ...editing, mvp_scope: e.target.value })
                  }
                />
              </div>
            </div>

            {/* 08. User Journey Steps */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label>08. User Journey Steps</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      user_journey: [
                        ...(editing.user_journey ?? []),
                        {
                          step: String((editing.user_journey?.length ?? 0) + 1).padStart(
                            2,
                            "0"
                          ),
                          actor: "User",
                          action: "",
                          outcome: "",
                        },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Step
                </Button>
              </div>
              {(editing.user_journey ?? []).map((step, sIdx) => (
                <div
                  key={sIdx}
                  className="grid gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/40 p-3 sm:grid-cols-12"
                >
                  <Input
                    className="sm:col-span-2"
                    value={step.step}
                    placeholder="01"
                    onChange={(e) => {
                      const next = [...editing.user_journey];
                      next[sIdx] = { ...step, step: e.target.value };
                      setEditing({ ...editing, user_journey: next });
                    }}
                  />
                  <Input
                    className="sm:col-span-3"
                    value={step.actor}
                    placeholder="Actor"
                    onChange={(e) => {
                      const next = [...editing.user_journey];
                      next[sIdx] = { ...step, actor: e.target.value };
                      setEditing({ ...editing, user_journey: next });
                    }}
                  />
                  <Input
                    className="sm:col-span-3"
                    value={step.action}
                    placeholder="Action"
                    onChange={(e) => {
                      const next = [...editing.user_journey];
                      next[sIdx] = { ...step, action: e.target.value };
                      setEditing({ ...editing, user_journey: next });
                    }}
                  />
                  <Input
                    className="sm:col-span-3"
                    value={step.outcome}
                    placeholder="Outcome"
                    onChange={(e) => {
                      const next = [...editing.user_journey];
                      next[sIdx] = { ...step, outcome: e.target.value };
                      setEditing({ ...editing, user_journey: next });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="sm:col-span-1 text-red-500"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        user_journey: editing.user_journey.filter(
                          (_, i) => i !== sIdx
                        ),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <StringListEditor
              label="10a. MVP Features"
              items={editing.mvp_features}
              onChange={(mvp_features) =>
                setEditing({ ...editing, mvp_features })
              }
              placeholder="Add MVP feature..."
            />

            <StringListEditor
              label="10b. Key Product Outputs"
              items={editing.key_outputs}
              onChange={(key_outputs) =>
                setEditing({ ...editing, key_outputs })
              }
              placeholder="Add key output..."
            />

            <div className="space-y-1.5">
              <Label>10c. Prioritisation Rationale</Label>
              <Textarea
                rows={2}
                value={editing.prioritisation_notes}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    prioritisation_notes: e.target.value,
                  })
                }
              />
            </div>

            {/* 11. Prototype Gallery Screenshots */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label>11. Prototype &amp; Wireframe Gallery</Label>
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={handleGalleryUpload}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={galleryUploading}
                  onClick={() => galleryInputRef.current?.click()}
                >
                  {galleryUploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Upload Screenshot
                </Button>
              </div>
              {(editing.gallery_images ?? []).length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {editing.gallery_images.map((gImg, gIdx) => (
                    <div
                      key={gIdx}
                      className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/40 p-3"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={gImg.url}
                        alt={gImg.caption}
                        className="h-28 w-full rounded-lg object-cover"
                      />
                      <Input
                        value={gImg.caption}
                        placeholder="Caption"
                        onChange={(e) => {
                          const next = [...editing.gallery_images];
                          next[gIdx] = { ...gImg, caption: e.target.value };
                          setEditing({ ...editing, gallery_images: next });
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={gImg.category}
                          onChange={(e) => {
                            const next = [...editing.gallery_images];
                            next[gIdx] = { ...gImg, category: e.target.value };
                            setEditing({ ...editing, gallery_images: next });
                          }}
                          className="h-9 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs"
                        >
                          <option value="Prototype">Prototype</option>
                          <option value="Wireframe">Wireframe</option>
                          <option value="Dashboard">Dashboard</option>
                          <option value="Workflow">Workflow</option>
                        </select>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="text-red-500"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              gallery_images: editing.gallery_images.filter(
                                (_, i) => i !== gIdx
                              ),
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <StringListEditor
              label="12. Challenges & Learnings"
              items={editing.challenges_learnings ?? []}
              onChange={(challenges_learnings) =>
                setEditing({ ...editing, challenges_learnings })
              }
              placeholder="Add challenge or learning..."
            />

            <div className="space-y-1.5">
              <Label>Accuracy / Stage Disclaimer (Optional)</Label>
              <Input
                value={editing.disclaimer}
                onChange={(e) =>
                  setEditing({ ...editing, disclaimer: e.target.value })
                }
                placeholder="e.g. Early-stage prototype concept; not statistically validated."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Prototype URL (Optional)</Label>
                <Input
                  value={editing.live_url || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      live_url: e.target.value || null,
                    })
                  }
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Repository URL (Optional)</Label>
                <Input
                  value={editing.repo_url || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      repo_url: e.target.value || null,
                    })
                  }
                  placeholder="https://github.com/..."
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3.5">
                <span className="text-sm font-medium">Featured project</span>
                <Switch
                  checked={editing.is_featured}
                  onCheckedChange={(is_featured) =>
                    setEditing({ ...editing, is_featured })
                  }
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
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          Add, edit, reorder, feature, or hide portfolio projects without
          touching code.
        </p>
        <Button size="sm" onClick={startNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      {items.map((proj, idx) => (
        <Card key={proj.id}>
          <CardContent className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {proj.name}
                </h3>
                <Badge variant="accent">{proj.status}</Badge>
                {proj.is_featured && <Badge variant="success">Featured</Badge>}
                {!proj.is_visible && <Badge variant="amber">Hidden</Badge>}
              </div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                {proj.category}
              </p>
              <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">
                {proj.short_description}
              </p>
            </div>

            <div className="flex flex-wrap shrink-0 items-center gap-1.5">
              <Button
                size="icon"
                variant="ghost"
                disabled={idx === 0}
                onClick={() => handleMove(idx, -1)}
                aria-label="Move up"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={idx === items.length - 1}
                onClick={() => handleMove(idx, 1)}
                aria-label="Move down"
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => quickToggle(proj, "is_featured")}
                title={proj.is_featured ? "Unfeature" : "Mark as featured"}
                aria-label="Toggle featured"
              >
                <Star
                  className={`h-4 w-4 ${
                    proj.is_featured
                      ? "fill-amber-400 text-amber-500"
                      : "text-[var(--text-muted)]"
                  }`}
                />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => quickToggle(proj, "is_visible")}
                title={proj.is_visible ? "Hide from public" : "Show on public"}
                aria-label="Toggle visibility"
              >
                {proj.is_visible ? (
                  <Eye className="h-4 w-4 text-emerald-600" />
                ) : (
                  <EyeOff className="h-4 w-4 text-[var(--text-muted)]" />
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsNew(false);
                  setEditing(proj);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => handleDelete(proj.id)}
                className="text-red-500 hover:bg-red-500/10"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ============================================================================
// 3. Skills Manager
// ============================================================================
const ICON_OPTIONS = [
  "Compass",
  "BarChart3",
  "Zap",
  "MessageSquare",
  "Sparkles",
  "Briefcase",
  "Layers",
  "Target",
  "Lightbulb",
];

export function SkillsManager({
  items,
  onChange,
  onPreview,
}: {
  items: SkillCategory[];
  onChange: (next: SkillCategory[]) => void;
  onPreview: () => void;
}) {
  const [editing, setEditing] = useState<SkillCategory | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setIsNew(true);
    setEditing({
      id: "",
      category: "",
      icon_name: "Layers",
      items: [],
      note: "",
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
      const saved = await saveCollectionItem<SkillCategory>(
        "skills",
        editing,
        isNew
      );
      const next = isNew
        ? [...items, saved]
        : items.map((i) => (i.id === saved.id ? saved : i));
      onChange(next);
      setEditing(null);
      toast.success(isNew ? "Skill category added." : "Skill category updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCollectionItem("skills", id);
      onChange(items.filter((i) => i.id !== id));
      toast.success("Skill category deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    try {
      const next = await reorderCollectionItems("skills", items, idx, dir);
      onChange(next);
      toast.success("Skills order updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reorder failed.");
    }
  };

  if (editing) {
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            {isNew ? "Add Skill Category" : `Edit: ${editing.category}`}
          </h3>
          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Category Name</Label>
                <Input
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Icon</Label>
                <select
                  value={editing.icon_name}
                  onChange={(e) =>
                    setEditing({ ...editing, icon_name: e.target.value })
                  }
                  className="flex h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {ICON_OPTIONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <StringListEditor
              label="Skills & Tools"
              items={editing.items}
              onChange={(skillItems) =>
                setEditing({ ...editing, items: skillItems })
              }
              placeholder="e.g. Product Discovery"
            />

            <div className="space-y-1.5">
              <Label>Optional Footnote</Label>
              <Input
                value={editing.note}
                onChange={(e) =>
                  setEditing({ ...editing, note: e.target.value })
                }
                placeholder="e.g. Excel formulas, data organisation and reporting."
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
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          Organise skills by category and adjust their display order.
        </p>
        <Button size="sm" onClick={startNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Skill Group
        </Button>
      </div>

      {items.map((group, idx) => (
        <Card key={group.id}>
          <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {group.category}
                </h3>
                {!group.is_visible && <Badge variant="amber">Hidden</Badge>}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {group.items.join(" · ")}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                size="icon"
                variant="ghost"
                disabled={idx === 0}
                onClick={() => handleMove(idx, -1)}
                aria-label="Move up"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={idx === items.length - 1}
                onClick={() => handleMove(idx, 1)}
                aria-label="Move down"
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsNew(false);
                  setEditing(group);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => handleDelete(group.id)}
                className="text-red-500 hover:bg-red-500/10"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ============================================================================
// 4. Education Manager
// ============================================================================
export function EducationManager({
  items,
  onChange,
  onPreview,
}: {
  items: EducationItem[];
  onChange: (next: EducationItem[]) => void;
  onPreview: () => void;
}) {
  const [editing, setEditing] = useState<EducationItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setIsNew(true);
    setEditing({
      id: "",
      degree: "",
      institution: "",
      university: "",
      duration: "",
      score: "",
      status_badge: "",
      is_highlighted: false,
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
      const saved = await saveCollectionItem<EducationItem>(
        "education",
        editing,
        isNew
      );
      const next = isNew
        ? [...items, saved]
        : items.map((i) => (i.id === saved.id ? saved : i));
      onChange(next);
      setEditing(null);
      toast.success(isNew ? "Education added." : "Education updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCollectionItem("education", id);
      onChange(items.filter((i) => i.id !== id));
      toast.success("Education record deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    try {
      const next = await reorderCollectionItems("education", items, idx, dir);
      onChange(next);
      toast.success("Education order updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reorder failed.");
    }
  };

  if (editing) {
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            {isNew ? "Add Education Entry" : `Edit: ${editing.degree}`}
          </h3>
          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Degree / Qualification</Label>
                <Input
                  value={editing.degree}
                  onChange={(e) =>
                    setEditing({ ...editing, degree: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Institution / School</Label>
                <Input
                  value={editing.institution}
                  onChange={(e) =>
                    setEditing({ ...editing, institution: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>University / Board (Optional)</Label>
                <Input
                  value={editing.university}
                  onChange={(e) =>
                    setEditing({ ...editing, university: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Duration / Year</Label>
                <Input
                  value={editing.duration}
                  onChange={(e) =>
                    setEditing({ ...editing, duration: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Score / CGPA (Optional)</Label>
                <Input
                  value={editing.score}
                  onChange={(e) =>
                    setEditing({ ...editing, score: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Status Badge (Optional)</Label>
                <Input
                  value={editing.status_badge}
                  onChange={(e) =>
                    setEditing({ ...editing, status_badge: e.target.value })
                  }
                  placeholder="e.g. Currently Pursuing"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3.5">
                <span className="text-sm font-medium">
                  Visually highlight entry
                </span>
                <Switch
                  checked={editing.is_highlighted}
                  onCheckedChange={(is_highlighted) =>
                    setEditing({ ...editing, is_highlighted })
                  }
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
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your academic degrees and highlight your current MBA.
        </p>
        <Button size="sm" onClick={startNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Education
        </Button>
      </div>

      {items.map((edu, idx) => (
        <Card key={edu.id}>
          <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {edu.degree}
                </h3>
                <Badge variant="outline">{edu.duration}</Badge>
                {edu.is_highlighted && <Badge variant="accent">Highlighted</Badge>}
                {!edu.is_visible && <Badge variant="amber">Hidden</Badge>}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {edu.institution}
                {edu.university ? ` · ${edu.university}` : ""}
                {edu.score ? ` · ${edu.score}` : ""}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                size="icon"
                variant="ghost"
                disabled={idx === 0}
                onClick={() => handleMove(idx, -1)}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={idx === items.length - 1}
                onClick={() => handleMove(idx, 1)}
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsNew(false);
                  setEditing(edu);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => handleDelete(edu.id)}
                className="text-red-500 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ============================================================================
// 5. Interests Manager
// ============================================================================
export function InterestsManager({
  items,
  onChange,
  onPreview,
}: {
  items: InterestItem[];
  onChange: (next: InterestItem[]) => void;
  onPreview: () => void;
}) {
  const [editing, setEditing] = useState<InterestItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setIsNew(true);
    setEditing({
      id: "",
      title: "",
      description: "",
      icon_key: "sparkles",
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
      const saved = await saveCollectionItem<InterestItem>(
        "interests",
        editing,
        isNew
      );
      const next = isNew
        ? [...items, saved]
        : items.map((i) => (i.id === saved.id ? saved : i));
      onChange(next);
      setEditing(null);
      toast.success(isNew ? "Interest added." : "Interest updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCollectionItem("interests", id);
      onChange(items.filter((i) => i.id !== id));
      toast.success("Interest deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  if (editing) {
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            {isNew ? "Add Personal Interest" : `Edit: ${editing.title}`}
          </h3>
          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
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
                <Label>Visual Icon</Label>
                <select
                  value={editing.icon_key}
                  onChange={(e) =>
                    setEditing({ ...editing, icon_key: e.target.value })
                  }
                  className="flex h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="cricket">Cricket</option>
                  <option value="formula1">Formula 1 / Motorsport</option>
                  <option value="writing">Writing</option>
                  <option value="sparkles">General</option>
                </select>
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
                required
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
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your Beyond Product Management interests.
        </p>
        <Button size="sm" onClick={startNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Interest
        </Button>
      </div>

      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                {!item.is_visible && <Badge variant="amber">Hidden</Badge>}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {item.description}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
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
      ))}
    </div>
  );
}
