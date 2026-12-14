import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#080b14",
        color: "#f1f5f9",
        padding: "64px",
        border: "8px solid #60a5fa",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 22,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#60a5fa",
          fontWeight: 700,
        }}
      >
        <span>AIAS // @AIAS/GATEKEEPER RUNTIME</span>
        <span>DETERMINISTIC CONTROL PLANE</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08 }}>
          The Deterministic Control Plane for Production AI
        </div>
        <div style={{ fontSize: 28, color: "#94a3b8", lineHeight: 1.4 }}>
          Execution Firewall · Merkle Flight Recorder · Sovereign Model
          Arbitrage · B2B Escrow Clearinghouse · Board Assurance Dossiers
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "2px solid #1e293b",
          paddingTop: "24px",
          fontSize: 22,
          color: "#cbd5e1",
        }}
      >
        <span>aiautomatedsystems.ca/gatekeeper</span>
        <span>100% Static-First · Zero Lock-In</span>
      </div>
    </div>,
    { ...size },
  );
}
