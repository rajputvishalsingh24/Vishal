"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function buildContactMailtoUrl({
  recipient,
  name,
  email,
  organisation,
  purpose,
  message,
}: {
  recipient: string;
  name: string;
  email: string;
  organisation: string;
  purpose: string;
  message: string;
}): { mailtoUrl: string; subject: string; formattedBody: string } {
  const subject = `New Portfolio Enquiry – ${name}`;
  const formattedBody = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Organisation: ${organisation || "Not specified"}`,
    `Purpose of Contact: ${purpose}`,
    "",
    "Message:",
    message,
  ].join("\n");

  const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(formattedBody)}`;

  return { mailtoUrl, subject, formattedBody };
}

export function ContactSection({
  profile,
  contact,
  settings,
}: ContactSectionProps) {
  const recipientEmail = profile.email || "2026MBAPM038@HSB.edu.in";
  const defaultEmailMeHref = `mailto:${recipientEmail}?subject=${encodeURIComponent(
    "Professional Enquiry – Vishal Kumar Singh"
  )}`;

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [preparedDraft, setPreparedDraft] = useState<{
    mailtoUrl: string;
    subject: string;
    formattedBody: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(recipientEmail);
      setCopiedEmail(true);
      toast.success("Email address copied to clipboard");
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error("Could not copy email address");
    }
  };

  const handleCopyFormattedMessage = async () => {
    if (!preparedDraft) return;
    const fullText = `To: ${recipientEmail}\nSubject: ${preparedDraft.subject}\n\n${preparedDraft.formattedBody}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedMessage(true);
      toast.success("Formatted message copied to clipboard");
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      toast.error("Could not copy formatted message");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedOrg = organisation.trim();
    const trimmedPurpose = purpose.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (!trimmedPurpose) {
      setFormError("Please select a purpose of contact.");
      return;
    }

    if (trimmedMessage.length < 5) {
      setFormError("Please enter your message before continuing.");
      return;
    }

    const draft = buildContactMailtoUrl({
      recipient: recipientEmail,
      name: trimmedName,
      email: trimmedEmail,
      organisation: trimmedOrg,
      purpose: trimmedPurpose,
      message: trimmedMessage,
    });

    setPreparedDraft(draft);
    toast.info(
      "Your email application is opening with your message. Please review and send it."
    );

    // Open the visitor's default email client
    window.location.href = draft.mailtoUrl;
  };

  const handleReset = () => {
    setPreparedDraft(null);
    setFormError(null);
    setName("");
    setEmail("");
    setOrganisation("");
    setPurpose(PURPOSES[0]);
    setMessage("");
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
                      <a href={defaultEmailMeHref}>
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
                          href={defaultEmailMeHref}
                          className="block truncate text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {recipientEmail}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--accent)]"
                      >
                        {copiedEmail ? (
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

                {/* Right Column: Email-Based Contact Form */}
                <div className="lg:col-span-7">
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/35 p-5 sm:p-7">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      Send a Direct Message
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Opens your default email application with a pre-filled
                      message to {recipientEmail}.
                    </p>

                    {preparedDraft ? (
                      <div className="mt-6 space-y-4 rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface)] p-5 sm:p-6">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                            <Mail className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="text-base font-semibold text-[var(--text-primary)]">
                              Your email application is opening with your
                              message. Please review and send it.
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                              Your message is not sent automatically by this
                              page—please click Send inside your email app. If
                              your device did not open an email client, use the
                              copy options below.
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-3.5 text-xs text-[var(--text-secondary)]">
                          <p className="font-semibold text-[var(--text-primary)]">
                            Subject: {preparedDraft.subject}
                          </p>
                          <pre className="mt-2 whitespace-pre-wrap font-sans leading-relaxed">
                            {preparedDraft.formattedBody}
                          </pre>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                          <a href={preparedDraft.mailtoUrl}>
                            <Button size="sm" className="gap-1.5">
                              <Mail className="h-3.5 w-3.5" />
                              Open Email App
                            </Button>
                          </a>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleCopyFormattedMessage}
                            className="gap-1.5"
                          >
                            {copiedMessage ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {copiedMessage
                              ? "Message Copied"
                              : "Copy Formatted Message"}
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleCopyEmail}
                            className="gap-1.5"
                          >
                            {copiedEmail ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            Copy Email Address
                          </Button>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-3">
                          <button
                            type="button"
                            onClick={() => setPreparedDraft(null)}
                            className="cursor-pointer text-xs font-medium text-[var(--accent)] hover:underline"
                          >
                            Edit message
                          </button>
                          <span className="text-[var(--text-muted)]">·</span>
                          <button
                            type="button"
                            onClick={handleReset}
                            className="cursor-pointer text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            Start new message
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="mt-5 space-y-4"
                      >
                        {formError && (
                          <div
                            role="alert"
                            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
                          >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{formError}</span>
                          </div>
                        )}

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
                            <Label htmlFor="cf-email">Email Address *</Label>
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
                              Purpose of Contact *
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
                            minLength={5}
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Share details about the role, project, or conversation..."
                          />
                        </div>

                        <Button
                          type="submit"
                          size="lg"
                          className="w-full gap-2 sm:w-auto"
                        >
                          <Send className="h-4 w-4" />
                          Send Message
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
