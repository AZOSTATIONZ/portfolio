import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name} — Electronic Engineer, Embedded Systems and IoT`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social-share card in the site's light, blue-accent style. next/og supports flexbox only. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          color: "#1a1c20",
          padding: 72,
          borderTop: "16px solid #4a76ee",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#2f56c9", fontWeight: 600 }}>
          <div style={{ width: 20, height: 20, borderRadius: 20, background: "#4a76ee", display: "flex" }} />
          Portfolio
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2, display: "flex" }}>{profile.name}</div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 38, color: "#3b3f47" }}>
            Electronic Engineer · Embedded Systems · IoT
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 28 }}>
          <div style={{ display: "flex", color: "#5a5f6b" }}>{profile.location}</div>
          <div style={{ display: "flex", gap: 10 }}>
            {["#1a1c20", "#1a1c20", "#4a76ee", "#1a1c20"].map((c, i) => (
              <div key={i} style={{ width: 22, height: 22, borderRadius: 22, background: c, display: "flex" }} />
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
