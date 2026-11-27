import { NextResponse, type NextRequest } from "next/server";
import JSZip from "jszip";
import { requireAdminApi } from "@/lib/auth";
import { getAdminPortfolioData } from "@/lib/portfolio-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const format = request.nextUrl.searchParams.get("format") || "json";
  const { data, extras } = await getAdminPortfolioData();

  const backupPayload = {
    exported_at: new Date().toISOString(),
    owner_email: auth.user.email,
    source: data.source,
    content: {
      profile: data.profile,
      contact: data.contact,
      about: data.about,
      currentFocus: data.currentFocus,
      opportunityStatus: data.opportunityStatus,
      experiences: data.experiences,
      projects: data.projects,
      articles: data.articles,
      optionalHighlights: data.optionalHighlights,
      skills: data.skills,
      education: data.education,
      interests: data.interests,
      settings: data.settings,
    },
    metadata: {
      mediaAssets: extras.mediaAssets,
      contactSubmissions: extras.submissions,
      contentRevisionsCount: extras.revisions.length,
      analyticsSummary: extras.analytics,
    },
  };

  const dateTag = new Date().toISOString().slice(0, 10);

  if (format === "zip") {
    const zip = new JSZip();
    zip.file(
      "portfolio-backup.json",
      JSON.stringify(backupPayload, null, 2)
    );

    const mediaFolder = zip.folder("media");
    for (const asset of extras.mediaAssets) {
      if (!asset.public_url || !mediaFolder) continue;
      try {
        const res = await fetch(asset.public_url, { cache: "no-store" });
        if (res.ok) {
          const buf = await res.arrayBuffer();
          const safeFile = asset.name.replace(/[^a-zA-Z0-9._-]/g, "-");
          mediaFolder.file(`${asset.category}-${safeFile}`, buf);
        }
      } catch {
        // Skip unreachable external media without failing the archive
      }
    }

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="vishal-portfolio-backup-${dateTag}.zip"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return new NextResponse(JSON.stringify(backupPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="vishal-portfolio-backup-${dateTag}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
