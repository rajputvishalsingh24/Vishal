"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/controls";
import { FadeIn } from "@/components/portfolio/motion-wrapper";
import { SharePortfolioButton } from "@/components/portfolio/share-portfolio-modal";
import type {
  ContactDetails,
  Profile,
  WebsiteSettings,
} from "@/types/portfolio";

interface ContactSectionProps {
  profile: Profile;
  contact: ContactDetails;
  settings: WebsiteSettings;
}

const PURPOSES = [
  "Internship / Job Opportunity",
  "Product Collaboration",
  "Networking / Informational Chat",
  "Case Study Feedback",
  "Other",
];

export function ContactSection({
  profile,
  contact,
  settings,
}: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [formStartedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      toast.success("Email copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy email");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          organisation,
          purpose,
          message,
          website,
          formStartedAt,
        }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        toast.error(json.error || "Could not send message.");
        return;
      }
      setSubmitted(true);
      setName("");
      setEmail("");
      setOrganisation("");
      setMessage("");
      toast.success(
        json.message || "Thank you for reaching out. Your message has been received."
      );
    } catch {
      toast.error("Network error while sending message. Please try Email Me.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-[var(--border)]/70 bg-[var(--surface)]/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <Card className="overflow-hidden border-[var(--border)] bg-[var(--surface)] shadow-md">
            <CardContent className="p-6 sm:p-10 lg:p-12">
              <div className="grid gap-10 lg:grid-cols-12">
                {/* Left Column: Direct Details & Social Links */}
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                      Get in Touch
                    </p>
                    <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                      {contact.contact_heading}
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {contact.contact_subheading}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2.5">
                      <a href={`mailto:${profile.email}`}>
                        <Button size="default" className="gap-2">
                          <Mail className="h-4 w-4" />
                          Email Me
                        </Button>
                      </a>

                      <a
                        href={profile.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          size="default"
                          variant="outline"
                          className="gap-1.5"
                        >
                          <Linkedin className="h-4 w-4" />
                          LinkedIn
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </a>

                      <a
                        href={profile.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          size="default"
                          variant="outline"
                          className="gap-1.5"
                        >
                          <Github className="h-4 w-4" />
                          GitHub
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    </div>
                  </div>

                  {/* Interactive Contact Card */}
                  <div className="mt-8 space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                      <div className="min-w-0">
                        <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          Email
                        </p>
                        <a
                          href={`mailto:${profile.email}`}
                          className="block truncate text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {profile.email}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--accent)]"
                      >
                        {copied ? (
                          <Check className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {settings.show_phone && contact.phone && (
                      <a
                        href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 transition-colors hover:border-[var(--accent)]/40"
                      >
                        <div>
                          <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                            Phone
                          </p>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {contact.phone}
                          </p>
                        </div>
                        <Phone className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      </a>
                    )}

                    <div className="flex items-center justify-between px-1 pt-1 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
                        {profile.location}
                      </span>
                      <SharePortfolioButton
                        title={`${profile.full_name} | ${profile.professional_title}`}
                        size="sm"
                        variant="ghost"
                        label="Share / QR"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column: Functional Contact Form */}
                <div className="lg:col-span-7">
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/35 p-5 sm:p-7">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      Send a Direct Message
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Messages are stored privately in Vishal&apos;s admin inbox.
                    </p>

                    {submitted ? (
                      <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                        <p className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                          Thank you for reaching out. Your message has been
                          received.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSubmitted(false)}
                          className="mt-4"
                        >
                          Send Another Message
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        {/* Honeypot anti-spam field */}
                        <div className="hidden" aria-hidden="true">
                          <label htmlFor="contact-website">Website</label>
                          <input
                            id="contact-website"
                            name="website"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={website}
                            onChange={(e) => setWebsite(e.target.value)}
                          />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label htmlFor="cf-name">Name *</Label>
                            <Input
                              id="cf-name"
                              required
                              minLength={2}
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Your full name"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="cf-email">Email *</Label>
                            <Input
                              id="cf-email"
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="you@company.com"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="cf-org">Organisation</Label>
                            <Input
                              id="cf-org"
                              value={organisation}
                              onChange={(e) => setOrganisation(e.target.value)}
                              placeholder="Company or university"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="cf-purpose">
                              Purpose of Contacting *
                            </Label>
                            <select
                              id="cf-purpose"
                              value={purpose}
                              onChange={(e) => setPurpose(e.target.value)}
                              className="flex h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40"
                            >
                              {PURPOSES.map((p) => (
                                <option key={p} value={p}>
                                  {p}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="cf-message">Message *</Label>
                          <Textarea
                            id="cf-message"
                            required
                            minLength={10}
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Share details about the role, project, or conversation..."
                          />
                        </div>

                        <Button
                          type="submit"
                          size="lg"
                          disabled={submitting}
                          className="w-full gap-2 sm:w-auto"
                        >
                          {submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                          {submitting ? "Sending..." : "Send Message"}
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </section>
  );
}

export function Footer({
  fullName,
  tagline,
}: {
  fullName: string;
  tagline: string;
}) {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg)] py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div>
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            {tagline}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            &copy; {new Date().getFullYear()} {fullName}. All rights reserved.
          </p>
        </div>

        <SharePortfolioButton
          size="sm"
          variant="outline"
          label="Share & QR Code"
        />
      </div>
    </footer>
  );
}
