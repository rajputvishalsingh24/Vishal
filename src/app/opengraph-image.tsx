import { ImageResponse } from "next/og";

export const alt =
  "Vishal Kumar Singh | MBA Candidate in Product Management";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAF9F6",
          padding: "64px 72px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          border: "1px solid #E4E4E7",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                backgroundColor: "#0F172A",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "-0.03em",
              }}
            >
              VS
            </div>
            <div
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: "#3B5BDB",
                letterSpacing: "0.08em",
              }}
            >
              PORTFOLIO
            </div>
          </div>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              backgroundColor: "#EEF2FF",
              color: "#3730A3",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            MBA 2026–2028
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              color: "#0F172A",
              lineHeight: 1.08,
              letterSpacing: "-0.035em",
            }}
          >
            Vishal Kumar Singh
          </div>
          <div
            style={{
              fontSize: "30px",
              fontWeight: 600,
              color: "#3B5BDB",
              letterSpacing: "-0.015em",
            }}
          >
            MBA Candidate | Product Management
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#475569",
              maxWidth: "880px",
              lineHeight: 1.4,
            }}
          >
            Turning Problems into Product Experiences — Product Thinking, MVP
            Definition & Early-Stage Prototyping.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #E4E4E7",
            paddingTop: "28px",
            fontSize: "20px",
            color: "#64748B",
          }}
        >
          <span>
            Hari Shankar Singhania School of Business (HSB), JK Lakshmipat
            University
          </span>
          <span style={{ color: "#0F172A", fontWeight: 600 }}>
            Product Owner Intern – JKLU
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
