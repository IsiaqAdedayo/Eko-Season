import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Where to stay in Lagos — booking checks before you pay";

const FLAGS = [
  "Payment to a personal account",
  "No street address until a deposit",
  "Photos that appear on other listings",
  "No live walkthrough of the unit",
];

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
            WHERE TO STAY
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.06, letterSpacing: -1 }}>
            A room you can check into
          </div>
          <div style={{ marginTop: 14, fontSize: 26, color: "rgba(255,247,236,0.6)" }}>
            Hotels, shortlets and Airbnbs — the checks before you pay
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {FLAGS.map((flag) => (
            <div
              key={flag}
              style={{
                fontSize: 23,
                borderTop: "1px solid rgba(255,247,236,0.12)",
                paddingTop: 8,
                color: "rgba(255,247,236,0.85)",
              }}
            >
              {`x  ${flag}`}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
