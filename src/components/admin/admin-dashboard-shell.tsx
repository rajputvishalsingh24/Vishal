"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Compass,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  Heart,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Settings,
  Sun,
  Target,
  User,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useTheme } from "@/components/theme-provider";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  OverviewPanel,
  type AdminTabKey,
} from "@/components/admin/overview-panel";
import {
  AboutEditor,
  ContactEditor,
  ProfileEditor,
  SettingsEditor,
} from "@/components/admin/singletons-panels";
import {
  EducationManager,
  ExperienceManager,
  InterestsManager,
  ProjectsManager,
  SkillsManager,
} from "@/components/admin/collection-panels";
import {
  MediaLibraryPanel,
  ResumeManagerPanel,
} from "@/components/admin/media-cv-panels";
import {
  AnalyticsPanel,
  ArticlesManager,
  FocusEditor,
  HistoryBackupPanel,
  OpportunityStatusEditor,
  OptionalHighlightsManager,
  SubmissionsInboxPanel,
} from "@/components/admin/phase2-panels";
import type { AdminDashboardExtras } from "@/lib/portfolio-service";
import type { MediaAsset, PortfolioData } from "@/types/portfolio";

const SIDEBAR_GROUPS: Array<{
  heading: string;
  items: Array<{
    key: AdminTabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    heading: "Core Content",
    items: [
      { key: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
      { key: "profile", label: "Profile & Journey", icon: User },
      { key: "focus", label: "What I'm Focused On", icon: Compass },
      { key: "opportunity", label: "Opportunity Status", icon: Target },
      { key: "about", label: "About Me", icon: Compass },
      { key: "experience", label: "Experience", icon: Briefcase },
      { key: "projects", label: "Case Studies", icon: FolderKanban },
      { key: "skills", label: "Skills", icon: Wrench },
      { key: "education", label: "Education", icon: GraduationCap },
      { key: "interests", label: "Interests", icon: Heart },
    ],
  },
  {
    heading: "Publishing & Growth",
    items: [
      { key: "articles", label: "Notes & Insights", icon: BookOpen },
      { key: "highlights", label: "Optional Modules", icon: Award },
      { key: "contact", label: "Contact Settings", icon: Mail },
      { key: "inbox", label: "Contact Inbox", icon: Inbox },
    ],
  },
  {
    heading: "Assets & Operations",
    items: [
      { key: "media", label: "Media Library", icon: ImageIcon },
      { key: "resume", label: "Resume Management", icon: FileText },
      { key: "analytics", label: "Analytics", icon: BarChart3 },
      { key: "history", label: "History & Backup", icon: History },
      { key: "settings", label: "Website Settings", icon: Settings },
    ],
  },
];

export function AdminDashboardShell({
  initialData,
  initialExtras,
  ownerEmail,
}: {
  initialData: PortfolioData;
  initialExtras: AdminDashboardExtras;
  ownerEmail: string;
}) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");
  const [data, setData] = useState<PortfolioData>(initialData);
  const [extras, setExtras] = useState<AdminDashboardExtras>(initialExtras);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const allItems = SIDEBAR_GROUPS.flatMap((g) => g.items);
  const activeTitle =
    allItems.find((i) => i.key === activeTab)?.label ?? "Dashboard Overview";

  const unreadInboxCount = extras.submissions.filter(
    (s) => s.status === "unread"
  ).length;
  const unreadNotificationCount = extras.notifications.filter(
    (n) => !n.is_read
  ).length;

  const refreshAllFromServer = async () => {
    try {
      const res = await fetch("/api/admin/portfolio", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as {
        data?: PortfolioData;
        extras?: AdminDashboardExtras;
      };
      if (json.data) setData(json.data);
      if (json.extras) setExtras(json.extras);
    } catch {
      // ignore
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      setExtras((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, is_read: true })),
      }));
      toast.success("All notifications marked as read.");
    } catch {
      toast.error("Could not update notifications.");
    }
  };

  const handleLogout = async () => {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      toast.success("Logged out safely.");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out.");
    }
  };

  const addMediaAsset = (asset: MediaAsset) => {
    setExtras((prev) => ({
      ...prev,
      mediaAssets: [asset, ...prev.mediaAssets],
    }));
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--text-primary)] text-xs font-bold text-[var(--bg)]">
            {data.profile.monogram || "VS"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[var(--text-primary)]">
              Portfolio CMS
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {ownerEmail}
            </p>
          </div>
        </div>

        <nav className="mt-5 space-y-5" aria-label="Admin sections">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.heading}>
              <p className="px-3 pb-1.5 font-mono-meta text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {group.heading}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.key;
                  const showBadge =
                    item.key === "inbox" && unreadInboxCount > 0;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.key);
                        setMobileNavOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold"
                          : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {showBadge && (
                        <span className="rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {unreadInboxCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-6 border-t border-[var(--border)] pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 overflow-y-auto border-r border-[var(--border)] bg-[var(--surface)]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-[var(--text-muted)]"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/85 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate text-base font-bold text-[var(--text-primary)] sm:text-lg">
              {activeTitle}
            </h1>
            <Badge
              variant={
                data.settings.site_status === "live" ? "success" : "amber"
              }
              className="hidden sm:inline-flex"
            >
              {data.settings.site_status === "live" ? "Live" : "Maintenance"}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications Bell */}
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Open notifications"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Bell className="h-4 w-4" />
              {(unreadNotificationCount > 0 || unreadInboxCount > 0) && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-white">
                  {unreadNotificationCount + unreadInboxCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setPreviewOpen(true)}
            >
              Preview Site
            </Button>

            <Link href="/" target="_blank" rel="noopener noreferrer">
              <Button size="sm" className="gap-1.5">
                <span className="hidden sm:inline">View Live</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <div className="mx-auto max-w-5xl">
            {activeTab === "overview" && (
              <OverviewPanel
                data={data}
                extras={extras}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === "profile" && (
              <ProfileEditor
                profile={data.profile}
                onSaved={(profile) => setData((d) => ({ ...d, profile }))}
                onAssetUploaded={addMediaAsset}
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "focus" && (
              <FocusEditor
                focus={data.currentFocus}
                onSaved={(currentFocus) =>
                  setData((d) => ({ ...d, currentFocus }))
                }
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "opportunity" && (
              <OpportunityStatusEditor
                status={data.opportunityStatus}
                onSaved={(opportunityStatus) =>
                  setData((d) => ({ ...d, opportunityStatus }))
                }
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "about" && (
              <AboutEditor
                about={data.about}
                onSaved={(about) => setData((d) => ({ ...d, about }))}
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "experience" && (
              <ExperienceManager
                items={data.experiences}
                onChange={(experiences) =>
                  setData((d) => ({ ...d, experiences }))
                }
                onAssetUploaded={addMediaAsset}
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "projects" && (
              <ProjectsManager
                items={data.projects}
                onChange={(projects) => setData((d) => ({ ...d, projects }))}
                onAssetUploaded={addMediaAsset}
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "articles" && (
              <ArticlesManager
                items={data.articles}
                onChange={(articles) => setData((d) => ({ ...d, articles }))}
                onAssetUploaded={addMediaAsset}
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "highlights" && (
              <OptionalHighlightsManager
                items={data.optionalHighlights}
                onChange={(optionalHighlights) =>
                  setData((d) => ({ ...d, optionalHighlights }))
                }
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "skills" && (
              <SkillsManager
                items={data.skills}
                onChange={(skills) => setData((d) => ({ ...d, skills }))}
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "education" && (
              <EducationManager
                items={data.education}
                onChange={(education) => setData((d) => ({ ...d, education }))}
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "interests" && (
              <InterestsManager
                items={data.interests}
                onChange={(interests) => setData((d) => ({ ...d, interests }))}
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "contact" && (
              <ContactEditor
                contact={data.contact}
                profile={data.profile}
                settings={data.settings}
                onSavedContact={(contact) => setData((d) => ({ ...d, contact }))}
                onSavedProfile={(profile) => setData((d) => ({ ...d, profile }))}
                onSavedSettings={(settings) =>
                  setData((d) => ({ ...d, settings }))
                }
                onPreview={() => setPreviewOpen(true)}
              />
            )}

            {activeTab === "inbox" && (
              <SubmissionsInboxPanel
                items={extras.submissions}
                onChange={(submissions) =>
                  setExtras((prev) => ({ ...prev, submissions }))
                }
              />
            )}

            {activeTab === "media" && (
              <MediaLibraryPanel
                assets={extras.mediaAssets}
                onAssetsChange={(mediaAssets) =>
                  setExtras((prev) => ({ ...prev, mediaAssets }))
                }
              />
            )}

            {activeTab === "resume" && (
              <ResumeManagerPanel
                profile={data.profile}
                onProfileSaved={(profile) => setData((d) => ({ ...d, profile }))}
                onAssetUploaded={addMediaAsset}
              />
            )}

            {activeTab === "analytics" && (
              <AnalyticsPanel analytics={extras.analytics} />
            )}

            {activeTab === "history" && (
              <HistoryBackupPanel
                revisions={extras.revisions}
                onRestored={refreshAllFromServer}
              />
            )}

            {activeTab === "settings" && (
              <SettingsEditor
                settings={data.settings}
                onSaved={(settings) => setData((d) => ({ ...d, settings }))}
                onPreview={() => setPreviewOpen(true)}
              />
            )}
          </div>
        </main>
      </div>

      {/* Live Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-6xl overflow-hidden p-0">
          <DialogHeader className="border-b border-[var(--border)] px-6 py-4">
            <DialogTitle className="text-base">
              Live Public Portfolio Preview
            </DialogTitle>
            <DialogDescription>
              Previewing the published portfolio exactly as visitors see it.
            </DialogDescription>
          </DialogHeader>
          <div className="h-[75vh] w-full bg-[var(--bg)]">
            <iframe
              src="/"
              title="Public Portfolio Preview"
              className="h-full w-full border-0"
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Dashboard Notifications Modal */}
      <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-4 w-4 text-[var(--accent)]" />
              Dashboard Notifications
            </DialogTitle>
            <DialogDescription>
              Recent content saves, CV updates, published projects and new
              contact submissions.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-3">
            {unreadInboxCount > 0 && (
              <div className="flex items-center justify-between rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5 text-xs">
                <span className="font-semibold text-[var(--accent-text)]">
                  {unreadInboxCount} unread contact message
                  {unreadInboxCount === 1 ? "" : "s"} in Inbox
                </span>
                <Button
                  size="sm"
                  onClick={() => {
                    setNotificationsOpen(false);
                    setActiveTab("inbox");
                  }}
                >
                  Open Inbox
                </Button>
              </div>
            )}

            {extras.notifications.length > 0 && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleMarkNotificationsRead}
                >
                  Mark all as read
                </Button>
              </div>
            )}

            {extras.notifications.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--text-muted)]">
                No notifications yet. Activity from edits, CV updates, and
                submissions appears here.
              </p>
            ) : (
              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {extras.notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3 text-xs ${
                      n.is_read
                        ? "border-[var(--border)] bg-[var(--surface-muted)]/35"
                        : "border-[var(--accent)]/35 bg-[var(--surface)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {n.title}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {formatDateTime(n.created_at)}
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      {n.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
