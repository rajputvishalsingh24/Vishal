import { NextResponse, type NextRequest } from "next/server";
import { createHash } from "crypto";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getPublicPortfolioData } from "@/lib/portfolio-service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function trackCvDownload(request: NextRequest) {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const ua = request.headers.get("user-agent") || "unknown";
    const day = new Date().toISOString().slice(0, 10);
    const visitorHash = createHash("sha256")
      .update(`${ip}:${ua}:${day}`)
      .digest("hex")
      .slice(0, 24);
    await supabase.from("analytics_events").insert({
      event_type: "cv_download",
      path: "/api/cv",
      entity_slug: "cv",
      referrer_host: "direct",
      visitor_hash: visitorHash,
    });
  } catch {
    // Non-blocking
  }
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current.trim());
  return lines;
}

export async function GET(request: NextRequest) {
  await trackCvDownload(request);
  const data = await getPublicPortfolioData();
  const { profile, experiences, projects, education, skills, interests } = data;

  // If a custom PDF was uploaded to Supabase Storage, proxy/stream it with clean filename
  if (
    profile.cv_url &&
    profile.cv_url !== "/api/cv" &&
    (profile.cv_url.startsWith("https://") ||
      profile.cv_url.startsWith("http://"))
  ) {
    try {
      const upstream = await fetch(profile.cv_url, { cache: "no-store" });
      if (upstream.ok) {
        const buffer = await upstream.arrayBuffer();
        const filename = profile.cv_filename || "Vishal_Kumar_Singh_CV.pdf";
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${filename.replace(/"/g, "")}"`,
            "Cache-Control": "no-store",
          },
        });
      }
    } catch {
      // Fall through to generated PDF fallback if upstream fetch fails
    }
  }

  // Generate an authentic, clean PDF CV from the live database / portfolio content
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const margin = 48;
  const pageWidth = 595.28;
  let y = 795;

  const ensureSpace = (needed: number) => {
    if (y - needed < 52) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = 795;
    }
  };

  const drawTextLine = (
    text: string,
    opts: {
      size?: number;
      bold?: boolean;
      color?: ReturnType<typeof rgb>;
      indent?: number;
      lineHeight?: number;
    } = {}
  ) => {
    const size = opts.size ?? 9.5;
    const lineHeight = opts.lineHeight ?? size + 4;
    ensureSpace(lineHeight);
    page.drawText(text.replace(/[^\x20-\x7E\u2013\u2014]/g, "-"), {
      x: margin + (opts.indent ?? 0),
      y,
      size,
      font: opts.bold ? fontBold : fontRegular,
      color: opts.color ?? rgb(0.12, 0.16, 0.23),
    });
    y -= lineHeight;
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(26);
    y -= 6;
    page.drawText(title.toUpperCase(), {
      x: margin,
      y,
      size: 10,
      font: fontBold,
      color: rgb(0.23, 0.36, 0.86),
    });
    y -= 4;
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 0.75,
      color: rgb(0.84, 0.87, 0.92),
    });
    y -= 13;
  };

  // Header
  drawTextLine(profile.full_name, {
    size: 18,
    bold: true,
    color: rgb(0.06, 0.09, 0.16),
    lineHeight: 22,
  });
  drawTextLine(`${profile.professional_title} | ${profile.institution}`, {
    size: 10,
    color: rgb(0.28, 0.33, 0.41),
    lineHeight: 14,
  });
  drawTextLine(
    `${profile.email}  |  ${profile.linkedin_url.replace("https://", "")}  |  ${profile.github_url.replace("https://", "")}`,
    {
      size: 8.5,
      color: rgb(0.35, 0.4, 0.5),
      lineHeight: 14,
    }
  );

  // Summary
  drawSectionHeader("Profile Summary");
  for (const line of wrapText(profile.hero_description, 94)) {
    drawTextLine(line, { size: 9.5, lineHeight: 13 });
  }

  // Experience
  if (experiences.length > 0) {
    drawSectionHeader("Experience");
    for (const exp of experiences) {
      drawTextLine(`${exp.organization} — ${exp.role} (${exp.duration})`, {
        size: 10,
        bold: true,
        lineHeight: 14,
      });
      for (const line of wrapText(exp.description, 94)) {
        drawTextLine(line, { size: 9.2, lineHeight: 12.5 });
      }
      for (const resp of exp.responsibilities) {
        for (const line of wrapText(`- ${resp}`, 90)) {
          drawTextLine(line, { size: 9, indent: 8, lineHeight: 12 });
        }
      }
      y -= 4;
    }
  }

  // Projects
  if (projects.length > 0) {
    drawSectionHeader("Selected Product Projects");
    for (const proj of projects) {
      drawTextLine(`${proj.name} (${proj.status})`, {
        size: 10,
        bold: true,
        lineHeight: 14,
      });
      for (const line of wrapText(proj.overview, 94)) {
        drawTextLine(line, { size: 9.2, lineHeight: 12.5 });
      }
      if (proj.problem_statement) {
        for (const line of wrapText(`Problem: ${proj.problem_statement}`, 90)) {
          drawTextLine(line, { size: 8.8, indent: 8, lineHeight: 12 });
        }
      }
      if (proj.mvp_features.length > 0) {
        for (const line of wrapText(
          `MVP Features: ${proj.mvp_features.join(", ")}`,
          90
        )) {
          drawTextLine(line, { size: 8.8, indent: 8, lineHeight: 12 });
        }
      }
      if (proj.key_outputs.length > 0) {
        for (const line of wrapText(
          `Key Outputs: ${proj.key_outputs.join(", ")}`,
          90
        )) {
          drawTextLine(line, { size: 8.8, indent: 8, lineHeight: 12 });
        }
      }
      y -= 4;
    }
  }

  // Education
  if (education.length > 0) {
    drawSectionHeader("Education");
    for (const edu of education) {
      const parts = [
        edu.degree,
        edu.institution,
        edu.university,
        edu.duration,
        edu.score || edu.status_badge,
      ].filter(Boolean);
      for (const line of wrapText(parts.join("  |  "), 94)) {
        drawTextLine(line, { size: 9.2, lineHeight: 13 });
      }
    }
  }

  // Skills
  if (skills.length > 0) {
    drawSectionHeader("Skills & Toolkit");
    for (const group of skills) {
      for (const line of wrapText(
        `${group.category}: ${group.items.join(", ")}`,
        94
      )) {
        drawTextLine(line, { size: 9.2, lineHeight: 12.5 });
      }
    }
  }

  // Interests
  if (interests.length > 0) {
    drawSectionHeader("Beyond Product Management");
    for (const item of interests) {
      for (const line of wrapText(`${item.title}: ${item.description}`, 94)) {
        drawTextLine(line, { size: 9, lineHeight: 12.5 });
      }
    }
  }

  const pdfBytes = await pdfDoc.save();
  const filename = profile.cv_filename || "Vishal_Kumar_Singh_CV.pdf";

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename.replace(/"/g, "")}"`,
      "Cache-Control": "no-store",
    },
  });
}
