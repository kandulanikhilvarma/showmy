import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Runs outside the page, so colours are literal copies of the tokens in DESIGN.md.
const ground = "#e9d7b8";
const ink = "#2a2119";
const moss = "#46622a";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: ground,
        }}
      >
        <svg width="120" height="120" viewBox="0 0 32 32">
          <path d="M22 10A6 6 0 1 0 16 16A6 6 0 1 1 10 22" fill="none" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="10" cy="22" r="3" fill={moss} />
        </svg>
      </div>
    ),
    size,
  );
}
