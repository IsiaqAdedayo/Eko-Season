import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Landing in Lagos — airport transfers and traffic";

// ASCII only: Satori fetches a font for any glyph the fallback lacks, and a
// unavailable network turns that into a failed prerender rather than a card.
const ROWS = [
  { mode: "Ride-hailing app", detail: "N10,000-25,000 · 45 min-2 hrs" },
  { mode: "Pre-booked car", detail: "N25,000-45,000 · 45 min-2 hrs" },
  { mode: "Official airport taxi", detail: "N20,000-40,000 · 45 min-2 hrs" },
  { mode: "Keke + Red Line + Bolt", detail: "about N4,500 · weekdays only" },
];

/** No remote assets: the card renders even when the image CDN is down. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(150deg, #17100b 0%, #241a14 55%, #3a2113 100%)",
          padding: "60px 72px",
          color: "#fff7ec",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 22, letterSpacing: 6, color: "#f2a03d" }}>ÈKÓ SEASON</div>
          <div style={{ fontSize: 20, letterSpacing: 4, color: "rgba(255,247,236,0.45)" }}>
            LOS → LAGOS
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1 }}>
            Landing in Lagos
          </div>
          <div style={{ marginTop: 12, fontSize: 26, color: "rgba(255,247,236,0.6)" }}>
            Terminals, transfers and the traffic that decides your first day
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {ROWS.map((row) => (
            <div
              key={row.mode}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 23,
                borderTop: "1px solid rgba(255,247,236,0.12)",
                paddingTop: 8,
              }}
            >
              <div style={{ color: "rgba(255,247,236,0.85)" }}>{row.mode}</div>
              <div style={{ color: "#f2a03d" }}>{row.detail}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
