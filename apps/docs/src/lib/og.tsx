import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** The shared Open Graph card: eyebrow, title, a line of text and a little bar chart. */
export function ogImage({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  const bars = [38, 52, 46, 64, 58, 76, 70, 92];
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "linear-gradient(135deg, #0b1020 0%, #1b1f4a 100%)",
        color: "#e6eaf5",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "#7c83ff" }} />
        <span style={{ fontWeight: 700 }}>FrameKit</span>
        <span style={{ color: "#8a94ad" }}>· {eyebrow}</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1.5 }}>
            {title}
          </div>
          {text && <div style={{ fontSize: 28, color: "#aab3cc", lineHeight: 1.35 }}>{text}</div>}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 220 }}>
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                width: 26,
                height: `${h}%`,
                borderRadius: 6,
                background: "#7c83ff",
                opacity: 0.45 + i * 0.07,
              }}
            />
          ))}
        </div>
      </div>
    </div>,
    OG_SIZE,
  );
}
