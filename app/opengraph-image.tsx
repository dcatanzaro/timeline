import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = "El recorrido personal y profesional de Damián Catanzaro";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#020617", color: "white" }}>
      <div style={{ display: "flex", color: "#60a5fa", fontSize: 28, marginBottom: 32 }}>Una historia de proyectos y aprendizajes</div>
      <div style={{ display: "flex", fontSize: 76, fontWeight: 700 }}>{site.name}</div>
      <div style={{ display: "flex", fontSize: 30, color: "#cbd5e1", marginTop: 32 }}>Mi recorrido personal y profesional</div>
    </div>,
    size,
  );
}
