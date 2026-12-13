import { ImageResponse } from "next/og";

export const alt = "Vaultz — Your money, clearly in one place";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 80% 18%, rgba(71, 153, 128, 0.2), transparent 52%), linear-gradient(135deg, #162028 0%, #0E151B 55%, #080C10 100%)",
          color: "#ECEBE6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #17222B 0%, #080C10 100%)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="42" height="42" viewBox="0 0 512 512" fill="none">
              <line
                x1="156"
                y1="168"
                x2="256"
                y2="348"
                stroke="#276B55"
                strokeWidth="62"
                strokeLinecap="round"
              />
              <line
                x1="256"
                y1="348"
                x2="356"
                y2="168"
                stroke="#7EEBC6"
                strokeWidth="62"
                strokeLinecap="round"
              />
              <circle cx="256" cy="174" r="24" fill="#BFFAE4" />
            </svg>
          </div>
          <span
            style={{
              fontSize: "30px",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            Vaultz
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              maxWidth: "900px",
              display: "flex",
            }}
          >
            Your money, clearly in one place.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#96938C",
              lineHeight: 1.4,
              maxWidth: "820px",
              display: "flex",
            }}
          >
            Track accounts, budgets, savings goals, and transfers on web and
            Android — with zero ads and zero clutter.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#96938C",
          }}
        >
          <span style={{ color: "#84F0CB", fontWeight: 600 }}>
            vaultz.zreon.space
          </span>
          <span>Private multi-currency finance · Web &amp; Android · Zero ads</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
