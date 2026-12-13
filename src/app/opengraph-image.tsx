import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Runs outside the page, so colours are literal copies of the tokens in DESIGN.md.
const ground = "#e9d7b8";
const card = "#fbf8f4";
const ink = "#2a2119";
const muted = "#6a5a49";
const line = "#c9b896";
const moss = "#46622a";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 48,
          background: ground,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 64,
            borderRadius: 24,
            background: card,
            color: ink,
            border: `1px solid ${line}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 36 }}>
            <svg width="52" height="52" viewBox="0 0 32 32">
              <path d="M8 24.5C8 15 17 20.5 21.6 11.6" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="8" cy="24.5" r="2.8" fill={ink} />
              <circle cx="23.6" cy="8.6" r="4.2" fill="none" stroke={moss} strokeWidth="2.4" />
              <circle cx="23.6" cy="8.6" r="1.4" fill={moss} />
            </svg>
            <span style={{ display: "flex" }}>
              show<span style={{ color: moss }}>my</span>
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 84, lineHeight: 1.04, letterSpacing: -2 }}>
            <span>Pick a direction.</span>
            <span style={{ color: muted }}>Your feed follows.</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: muted }}>
            <span>YouTube, podcasts and books, five a day</span>
            <span style={{ color: moss }}>Early access</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
