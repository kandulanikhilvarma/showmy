import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: 80,
          background: "#121614",
          color: "#f1ece3",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40 }}>
          <svg width="64" height="64" viewBox="0 0 32 32">
            <path d="M8 24.5C8 15 17 20.5 21.6 11.6" fill="none" stroke="#f1ece3" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="8" cy="24.5" r="2.8" fill="#f1ece3" />
            <circle cx="23.6" cy="8.6" r="4.2" fill="none" stroke="#ff7a4d" strokeWidth="2.4" />
            <circle cx="23.6" cy="8.6" r="1.4" fill="#ff7a4d" />
          </svg>
          <span style={{ display: "flex" }}>
            Show<span style={{ color: "#ff7a4d" }}>my</span>
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 1, letterSpacing: -3 }}>
          <span>Pick a direction.</span>
          <span style={{ color: "#ff7a4d" }}>Your feed follows.</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#a39b8f" }}>
          <span>YouTube, podcasts and books, five a day</span>
          <span>Early access</span>
        </div>
      </div>
    ),
    size,
  );
}
