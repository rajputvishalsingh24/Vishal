"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/controls";

export function AdminLoginClient({
  reason,
  configured,
}: {
  reason?: string;
  configured: boolean;
}) {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("2026MBAPM038@HSB.edu.in");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  const reasonMessage =
    reason === "unauthorized"
      ? "Access denied. Only the authorised owner account can access the admin dashboard."
      : reason === "not_configured"
        ? "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
        : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) {
      toast.error("Configure Supabase environment variables first.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();

      if (authMode === "password") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          toast.error(error.message);
          return;
        }

        const check = await fetch("/api/auth/session", { cache: "no-store" });
        const session = (await check.json()) as { isOwner?: boolean };

        if (!data.user || !session.isOwner) {
          await supabase.auth.signOut();
          toast.error(
            "This account is not authorised to access the admin dashboard."
          );
          return;
        }

        toast.success("Signed in successfully.");
        router.push("/admin");
        router.refresh();
      } else {
        const redirectTo = `${window.location.origin}/auth/callback?next=/admin`;
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            shouldCreateUser: false,
            emailRedirectTo: redirectTo,
          },
        });

        if (error) {
          toast.error(error.message);
          return;
        }

        setMagicSent(true);
        toast.success("Magic sign-in link sent to your authorised email.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Portfolio
        </Link>

        <Card className="border-[var(--border)] bg-[var(--surface)] shadow-lg">
          <CardContent className="p-7 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--text-primary)] text-sm font-bold text-[var(--bg)]">
                VS
              </div>
              <div>
                <h1 className="text-xl font-bold text-[var(--text-primary)]">
                  Private Admin Dashboard
                </h1>
                <p className="text-xs text-[var(--text-muted)]">
                  Owner-only content management for Vishal Kumar Singh
                </p>
              </div>
            </div>

            {reasonMessage && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{reasonMessage}</span>
              </div>
            )}

            {!configured && !reasonMessage && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Supabase is not configured in this environment. Set{" "}
                  <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
                  <code>.env.local</code> (see <code>README.md</code>).
                </span>
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("password");
                  setMagicSent(false);
                }}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                  authMode === "password"
                    ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("magic");
                  setMagicSent(false);
                }}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                  authMode === "magic"
                    ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Magic Link
              </button>
            </div>

            {magicSent ? (
              <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                <Mail className="mx-auto h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                  Check Your Inbox
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  If <strong>{email}</strong> is registered as the owner account,
                  a secure sign-in link has been sent.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-email">Authorised Email</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="2026MBAPM038@HSB.edu.in"
                  />
                </div>

                {authMode === "password" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-password">Password</Label>
                    <Input
                      id="admin-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading || !configured}
                  className="mt-2 w-full gap-2"
                  size="lg"
                >
                  <Lock className="h-4 w-4" />
                  {loading
                    ? "Verifying..."
                    : authMode === "password"
                      ? "Sign In to Dashboard"
                      : "Send Magic Sign-In Link"}
                </Button>
              </form>
            )}

            <p className="mt-6 border-t border-[var(--border)] pt-4 text-center text-[11px] leading-relaxed text-[var(--text-muted)]">
              Public registration is disabled. Access is enforced via Supabase
              Auth, server-side allowlist verification and PostgreSQL Row Level
              Security.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
