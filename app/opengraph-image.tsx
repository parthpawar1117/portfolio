import { ImageResponse } from "next/og";
import { site } from "@/lib/content";

/* Branded share card (1200x630) rendered at build time. Risograph palette:
   cream paper, navy ink, flame accent, snowflake mark. */

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#F7E7C8";
const FLAME = "#E8451C";
const INK = "#16305E";
const INK_SOFT = "#45568A";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "88px 96px",
          backgroundColor: PAPER,
          backgroundImage:
            "radial-gradient(60% 55% at 88% 6%, rgba(232,69,28,0.20), transparent 62%), radial-gradient(70% 60% at 4% 100%, rgba(22,48,94,0.16), transparent 66%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* eyebrow row: snowflake + label */}
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
            <g stroke={FLAME} strokeWidth="1.7" strokeLinecap="round">
              <line x1="12" y1="2.5" x2="12" y2="21.5" />
              <line x1="3.77" y1="7.25" x2="20.23" y2="16.75" />
              <line x1="20.23" y1="7.25" x2="3.77" y2="16.75" />
              <path d="M12 2.5 l-1.9 2 M12 2.5 l1.9 2" />
              <path d="M12 21.5 l-1.9 -2 M12 21.5 l1.9 -2" />
              <path d="M20.23 7.25 l-2.7 -0.3 M20.23 7.25 l-0.3 2.7" />
              <path d="M3.77 16.75 l2.7 0.3 M3.77 16.75 l0.3 -2.7" />
              <path d="M3.77 7.25 l2.7 -0.3 M3.77 7.25 l0.3 2.7" />
              <path d="M20.23 16.75 l-2.7 0.3 M20.23 16.75 l-0.3 -2.7" />
            </g>
          </svg>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              letterSpacing: 10,
              color: FLAME,
              fontWeight: 700,
            }}
          >
            {site.eyebrow.toUpperCase()}
          </div>
        </div>

        {/* name */}
        <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
          <div style={{ display: "flex", fontSize: 172, fontWeight: 800, letterSpacing: -6, lineHeight: 1 }}>
            <span style={{ color: INK }}>{site.firstName}&nbsp;</span>
            <span style={{ color: FLAME }}>{site.lastName}</span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 30,
              fontSize: 36,
              color: INK_SOFT,
              maxWidth: 900,
              lineHeight: 1.3,
            }}
          >
            {site.tagline}
          </div>
        </div>

        {/* baseline: role + accent bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ display: "flex", width: 64, height: 6, backgroundColor: FLAME, borderRadius: 3 }} />
          <div style={{ display: "flex", fontSize: 28, color: INK, fontWeight: 600 }}>
            {site.role}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
