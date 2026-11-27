"use client";

import React, { useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Download,
  Linkedin,
  MessageCircle,
  QrCode,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function SharePortfolioButton({
  title = "Vishal Kumar Singh | MBA Candidate in Product Management",
  variant = "outline",
  size = "default",
  label = "Share Portfolio",
}: {
  title?: string;
  variant?: "default" | "secondary" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const handleOpenShare = async () => {
    const currentUrl =
      typeof window !== "undefined" ? window.location.href : "";
    setShareUrl(currentUrl);
    setOpen(true);

    if (currentUrl) {
      try {
        const dataUrl = await QRCode.toDataURL(currentUrl, {
          width: 512,
          margin: 2,
          color: {
            dark: "#0F172A",
            light: "#FFFFFF",
          },
        });
        setQrDataUrl(dataUrl);
      } catch {
        setQrDataUrl("");
      }
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Portfolio link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = "Vishal-Kumar-Singh-Portfolio-QR.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("QR code downloaded");
  };

  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${title} — ${shareUrl}`
  )}`;

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleOpenShare}
        className="gap-2"
      >
        <Share2 className="h-4 w-4" />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-[var(--accent)]" />
              Share Portfolio
            </DialogTitle>
            <DialogDescription>
              Share on LinkedIn or WhatsApp, copy the link, or download a QR
              code for your CV and visiting card.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-5">
            {/* QR Preview */}
            <div className="flex flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-5">
              {qrDataUrl ? (
                <div className="rounded-2xl border border-[var(--border)] bg-white p-3 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt="QR code for Vishal Kumar Singh portfolio"
                    className="h-44 w-44"
                  />
                </div>
              ) : (
                <div className="flex h-44 w-44 items-center justify-center text-xs text-[var(--text-muted)]">
                  Generating QR...
                </div>
              )}

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleDownloadQr}
                disabled={!qrDataUrl}
                className="mt-4 gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                Download QR Code (PNG)
              </Button>
            </div>

            {/* Copy Link */}
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 pl-3.5">
              <span className="flex-1 truncate font-mono-meta text-xs text-[var(--text-secondary)]">
                {shareUrl}
              </span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleCopy}
                className="shrink-0 gap-1.5"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? "Copied" : "Copy Link"}
              </Button>
            </div>

            {/* Social Share Actions */}
            <div className="grid grid-cols-2 gap-3">
              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]/40 hover:bg-[var(--surface-muted)]"
              >
                <Linkedin className="h-4 w-4 text-[#0A66C2]" />
                LinkedIn
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-emerald-500/40 hover:bg-[var(--surface-muted)]"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                WhatsApp
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
