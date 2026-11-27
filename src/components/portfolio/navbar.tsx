"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Moon, Sun, X, ArrowUpRight } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import type { WebsiteSettings } from "@/types/portfolio";

interface NavbarProps {
  monogram: string;
  brandName: string;
  settings: WebsiteSettings;
  hasPublishedArticles?: boolean;
}

export function Navbar({
  monogram,
  brandName,
  settings,
  hasPublishedArticles = false,
}: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/#home", visible: true },
    { label: "About", href: "/#about", visible: settings.show_about },
    {
      label: "Experience",
      href: "/#experience",
      visible: settings.show_experience,
    },
    { label: "Projects", href: "/#projects", visible: settings.show_projects },
    {
      label: "Insights",
      href: "/insights",
      visible: settings.show_articles && hasPublishedArticles,
    },
    { label: "Skills", href: "/#skills", visible: settings.show_skills },
    {
      label: "Education",
      href: "/#education",
      visible: settings.show_education,
    },
    { label: "Contact", href: "/#contact", visible: settings.show_contact },
  ].filter((item) => item.visible);

  const shortName =
    brandName.split(" ").length >= 2
      ? `${brandName.split(" ")[0]} ${brandName.split(" ").slice(-1)[0]}`
      : brandName;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)]/80 bg-[var(--bg)]/88 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/#home"
          className="group flex min-h-11 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl pr-1"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--text-primary)] text-xs font-bold tracking-tight text-[var(--bg)] transition-transform duration-200 group-hover:scale-105">
            {monogram}
          </span>
          <span className="font-display text-sm font-bold tracking-[0.06em] uppercase text-[var(--text-primary)]">
            {shortName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <Link href="/#contact">
            <Button size="sm" className="gap-1.5 px-4">
              {settings.hero_connect_cta_label || "Let's Connect"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {/* Mobile Actions (44px+ accessible touch targets) */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 pb-6 pt-3 shadow-lg lg:hidden">
          <nav
            className="flex flex-col space-y-1"
            aria-label="Mobile navigation"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3">
              <Link
                href="/#contact"
                onClick={() => setMobileOpen(false)}
                className="block"
              >
                <Button size="lg" className="w-full justify-center gap-1.5">
                  {settings.hero_connect_cta_label || "Let's Connect"}
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
