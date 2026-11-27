"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label, Switch } from "@/components/ui/controls";
import {
  FormActionsBar,
  ImageUploadField,
  StringListEditor,
} from "@/components/admin/admin-helpers";
import type {
  About,
  ContactDetails,
  MediaAsset,
  Profile,
  WebsiteSettings,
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

export function ProfileEditor({
  profile,
  onSaved,
  onAssetUploaded,
  onPreview,
}: {
  profile: Profile;
  onSaved: (next: Profile) => void;
  onAssetUploaded: (asset: MediaAsset) => void;
  onPreview: () => void;
}) {
  const [form, setForm] = useState<Profile>(profile);
  const [saving, setSaving] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(profile);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await saveSingleton<Profile>("profile", form);
      onSaved(updated);
      toast.success("Profile information saved and published.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <ImageUploadField
            label="Profile Photograph"
            value={form.profile_image_url}
            category="profile"
            onChange={(url) => setForm({ ...form, profile_image_url: url })}
            onAssetUploaded={onAssetUploaded}
            helperText="Recommended: square or 4:5 portrait photo (JPEG, PNG, or WebP, max 5 MB). Removing it displays your VS monogram placeholder."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="monogram">Monogram (Logo)</Label>
              <Input
                id="monogram"
                value={form.monogram}
                onChange={(e) => setForm({ ...form, monogram: e.target.value })}
                maxLength={6}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="professional_title">Professional Title</Label>
              <Input
                id="professional_title"
                value={form.professional_title}
                onChange={(e) =>
                  setForm({ ...form, professional_title: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="institution">Institution</Label>
            <Input
              id="institution"
              value={form.institution}
              onChange={(e) =>
                setForm({ ...form, institution: e.target.value })
              }
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="intro_label">Hero Intro Eyebrow</Label>
              <Input
                id="intro_label"
                value={form.intro_label}
                onChange={(e) =>
                  setForm({ ...form, intro_label: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hero_headline">Hero Headline</Label>
            <Input
              id="hero_headline"
              value={form.hero_headline}
              onChange={(e) =>
                setForm({ ...form, hero_headline: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hero_description">Hero Introduction</Label>
            <Textarea
              id="hero_description"
              rows={4}
              value={form.hero_description}
              onChange={(e) =>
                setForm({ ...form, hero_description: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="current_journey_summary">
              Current Professional Journey Highlight
            </Label>
            <Textarea
              id="current_journey_summary"
              rows={2}
              value={form.current_journey_summary}
              onChange={(e) =>
                setForm({ ...form, current_journey_summary: e.target.value })
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="recruiter_summary">Recruiter Quick-Brief Summary</Label>
            <Textarea
              id="recruiter_summary"
              rows={2}
              value={form.recruiter_summary}
              onChange={(e) =>
                setForm({ ...form, recruiter_summary: e.target.value })
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="linkedin_url">LinkedIn URL</Label>
              <Input
                id="linkedin_url"
                type="url"
                value={form.linkedin_url}
                onChange={(e) =>
                  setForm({ ...form, linkedin_url: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="github_url">GitHub URL</Label>
              <Input
                id="github_url"
                type="url"
                value={form.github_url}
                onChange={(e) =>
                  setForm({ ...form, github_url: e.target.value })
                }
                required
              />
            </div>
          </div>

          <StringListEditor
            label="Hero Information Badges"
            items={form.hero_badges}
            onChange={(hero_badges) => setForm({ ...form, hero_badges })}
            placeholder="e.g. MBA 2026–2028"
          />

          <FormActionsBar
            saving={saving}
            dirty={dirty}
            onCancel={() => setForm(profile)}
            onPreview={onPreview}
          />
        </form>
      </CardContent>
    </Card>
  );
}

export function AboutEditor({
  about,
  onSaved,
  onPreview,
}: {
  about: About;
  onSaved: (next: About) => void;
  onPreview: () => void;
}) {
  const [form, setForm] = useState<About>(about);
  const [saving, setSaving] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(about);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await saveSingleton<About>("about", form);
      onSaved(updated);
      toast.success("About section updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save About.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1.5">
            <Label htmlFor="about_title">Section Heading</Label>
            <Input
              id="about_title"
              value={form.section_title}
              onChange={(e) =>
                setForm({ ...form, section_title: e.target.value })
              }
              required
            />
          </div>

          <StringListEditor
            label="About Paragraphs"
            items={form.paragraphs}
            onChange={(paragraphs) => setForm({ ...form, paragraphs })}
            placeholder="Add another paragraph..."
            multiline
          />

          <div className="space-y-1.5">
            <Label htmlFor="drives_title">Secondary Card Title</Label>
            <Input
              id="drives_title"
              value={form.drives_title}
              onChange={(e) =>
                setForm({ ...form, drives_title: e.target.value })
              }
              required
            />
          </div>

          <StringListEditor
            label="What Drives My Thinking Items"
            items={form.drives_items}
            onChange={(drives_items) => setForm({ ...form, drives_items })}
            placeholder="Add a guiding principle..."
          />

          <FormActionsBar
            saving={saving}
            dirty={dirty}
            onCancel={() => setForm(about)}
            onPreview={onPreview}
          />
        </form>
      </CardContent>
    </Card>
  );
}

export function ContactEditor({
  contact,
  profile,
  settings,
  onSavedContact,
  onSavedProfile,
  onSavedSettings,
  onPreview,
}: {
  contact: ContactDetails;
  profile: Profile;
  settings: WebsiteSettings;
  onSavedContact: (next: ContactDetails) => void;
  onSavedProfile: (next: Profile) => void;
  onSavedSettings: (next: WebsiteSettings) => void;
  onPreview: () => void;
}) {
  const [form, setForm] = useState<ContactDetails>(contact);
  const [email, setEmail] = useState(profile.email);
  const [linkedin, setLinkedin] = useState(profile.linkedin_url);
  const [github, setGithub] = useState(profile.github_url);
  const [showPhone, setShowPhone] = useState(settings.show_phone);
  const [saving, setSaving] = useState(false);

  const dirty =
    JSON.stringify(form) !== JSON.stringify(contact) ||
    email !== profile.email ||
    linkedin !== profile.linkedin_url ||
    github !== profile.github_url ||
    showPhone !== settings.show_phone;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [updatedContact, updatedProfile, updatedSettings] =
        await Promise.all([
          saveSingleton<ContactDetails>("contact_details", form),
          saveSingleton<Profile>("profile", {
            ...profile,
            email,
            linkedin_url: linkedin,
            github_url: github,
          }),
          saveSingleton<WebsiteSettings>("website_settings", {
            ...settings,
            show_phone: showPhone,
          }),
        ]);
      onSavedContact(updatedContact);
      onSavedProfile(updatedProfile);
      onSavedSettings(updatedSettings);
      toast.success("Contact information and phone visibility saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save contact.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Show Phone Number on Public Website
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Disabled by default for privacy. When disabled, your phone
                number is not exposed to public visitors.
              </p>
            </div>
            <Switch
              checked={showPhone}
              onCheckedChange={setShowPhone}
              aria-label="Toggle public phone visibility"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact_email">Public Email</Label>
              <Input
                id="contact_email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact_phone">Phone Number</Label>
              <Input
                id="contact_phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact_linkedin">LinkedIn URL</Label>
              <Input
                id="contact_linkedin"
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact_github">GitHub URL</Label>
              <Input
                id="contact_github"
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact_heading">Contact Section Heading</Label>
            <Input
              id="contact_heading"
              value={form.contact_heading}
              onChange={(e) =>
                setForm({ ...form, contact_heading: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact_subheading">Supporting Text</Label>
            <Textarea
              id="contact_subheading"
              rows={3}
              value={form.contact_subheading}
              onChange={(e) =>
                setForm({ ...form, contact_subheading: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="footer_tagline">Footer Tagline</Label>
            <Input
              id="footer_tagline"
              value={form.footer_tagline}
              onChange={(e) =>
                setForm({ ...form, footer_tagline: e.target.value })
              }
              required
            />
          </div>

          <FormActionsBar
            saving={saving}
            dirty={dirty}
            onCancel={() => {
              setForm(contact);
              setEmail(profile.email);
              setLinkedin(profile.linkedin_url);
              setGithub(profile.github_url);
              setShowPhone(settings.show_phone);
            }}
            onPreview={onPreview}
          />
        </form>
      </CardContent>
    </Card>
  );
}

export function SettingsEditor({
  settings,
  onSaved,
  onPreview,
}: {
  settings: WebsiteSettings;
  onSaved: (next: WebsiteSettings) => void;
  onPreview: () => void;
}) {
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(settings);

  const sectionToggles: Array<{
    key: keyof WebsiteSettings;
    label: string;
    desc: string;
  }> = [
    {
      key: "show_phone",
      label: "Display Phone Number",
      desc: "Show your phone number inside the public Contact card (off by default).",
    },
    {
      key: "show_snapshot",
      label: "Professional Snapshot Strip",
      desc: "Four-card product thinking & execution highlight strip below the hero.",
    },
    {
      key: "show_opportunity_status",
      label: "Opportunity Status Card",
      desc: "Show your internship & availability banner on the homepage.",
    },
    {
      key: "show_recruiter_summary",
      label: "Recruiter Snapshot Card",
      desc: "Quick-scan profile overview with jump links for hiring managers.",
    },
    {
      key: "show_focus",
      label: "What I'm Focused On Section",
      desc: "Current priorities across MBA, strategy and prototyping.",
    },
    {
      key: "show_about",
      label: "About Me Section",
      desc: "Narrative biography and 'What Drives My Thinking' card.",
    },
    {
      key: "show_experience",
      label: "Experience Section",
      desc: "Professional experience timeline.",
    },
    {
      key: "show_projects",
      label: "Selected Projects Section",
      desc: "Product portfolio case study cards.",
    },
    {
      key: "show_product_thinking",
      label: "Product Approach Section",
      desc: "Five-step 'How I Approach Product Problems' process.",
    },
    {
      key: "show_skills",
      label: "Skills & Toolkit Section",
      desc: "Categorized capabilities and tools.",
    },
    {
      key: "show_education",
      label: "Education Section",
      desc: "Academic timeline featuring MBA, B.Com and schooling.",
    },
    {
      key: "show_credentials",
      label: "Credentials & Activities Section",
      desc: "Optional certifications, achievements and workshops (hidden when empty).",
    },
    {
      key: "show_articles",
      label: "Notes, Ideas & Insights Section",
      desc: "Published writing & articles (hidden until at least one article is published).",
    },
    {
      key: "show_interests",
      label: "Beyond Work Section",
      desc: "Cricket, Formula 1 and Writing interests.",
    },
    {
      key: "show_contact",
      label: "Contact Section",
      desc: "Public contact CTA card and links.",
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await saveSingleton<WebsiteSettings>(
        "website_settings",
        form
      );
      onSaved(updated);
      toast.success("Website visibility settings updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Site Status */}
          <div className="space-y-2">
            <Label>Website Status</Label>
            <div className="grid grid-cols-2 gap-3 max-w-md">
              {(["live", "maintenance"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setForm({ ...form, site_status: status })}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                    form.site_status === status
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  <div className="text-sm font-semibold capitalize">
                    {status === "live" ? "Live (Public)" : "Maintenance Mode"}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {status === "live"
                      ? "Visible to everyone"
                      : "Shows maintenance notice"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Hero CTA Labels */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="cta_primary">Hero Primary CTA</Label>
              <Input
                id="cta_primary"
                value={form.hero_primary_cta_label}
                onChange={(e) =>
                  setForm({ ...form, hero_primary_cta_label: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cta_secondary">Hero CV CTA</Label>
              <Input
                id="cta_secondary"
                value={form.hero_secondary_cta_label}
                onChange={(e) =>
                  setForm({
                    ...form,
                    hero_secondary_cta_label: e.target.value,
                  })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cta_connect">Connect CTA</Label>
              <Input
                id="cta_connect"
                value={form.hero_connect_cta_label}
                onChange={(e) =>
                  setForm({ ...form, hero_connect_cta_label: e.target.value })
                }
                required
              />
            </div>
          </div>

          {/* Section Visibility Toggles */}
          <div className="space-y-3">
            <Label>Section Visibility Controls</Label>
            <div className="grid gap-3 md:grid-cols-2">
              {sectionToggles.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/45 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.desc}
                    </p>
                  </div>
                  <Switch
                    checked={Boolean(form[item.key])}
                    onCheckedChange={(checked) =>
                      setForm({ ...form, [item.key]: checked })
                    }
                    aria-label={item.label}
                  />
                </div>
              ))}
            </div>
          </div>

          <FormActionsBar
            saving={saving}
            dirty={dirty}
            onCancel={() => setForm(settings)}
            onPreview={onPreview}
          />
        </form>
      </CardContent>
    </Card>
  );
}
