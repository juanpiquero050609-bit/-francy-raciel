import { ImageResponse } from "next/og";

export const alt = "FRANCY & RACIEL — Boutique Premium";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Open Graph / Twitter card generated at build time (no external image needed). */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #7E2A42 0%, #4A182B 100%)",
          position: "relative",
          color: "#FAF7F4",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 28,
            left: 28,
            right: 28,
            bottom: 28,
            border: "2px solid rgba(212,163,115,0.75)",
            borderRadius: 18,
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 118,
            height: 118,
            borderRadius: 28,
            border: "2px solid #D4A373",
            background: "rgba(250,247,244,0.06)",
            fontSize: 58,
            fontWeight: 700,
            letterSpacing: 1,
            color: "#FAF7F4",
          }}
        >
          FR
        </div>
        <div
          style={{
            marginTop: 34,
            fontSize: 74,
            fontWeight: 700,
            letterSpacing: 8,
            display: "flex",
          }}
        >
          FRANCY &amp; RACIEL
        </div>
        <div
          style={{
            marginTop: 14,
            display: "flex",
            alignItems: "center",
            gap: 18,
            color: "#D4A373",
          }}
        >
          <div style={{ width: 90, height: 2, background: "#D4A373", display: "flex" }} />
          <div style={{ fontSize: 26, letterSpacing: 6, display: "flex" }}>BOUTIQUE PREMIUM</div>
          <div style={{ width: 90, height: 2, background: "#D4A373", display: "flex" }} />
        </div>
        <div style={{ marginTop: 28, fontSize: 26, color: "rgba(250,247,244,0.82)", display: "flex" }}>
          Elegancia que define tu estilo
        </div>
      </div>
    ),
    size,
  );
}
