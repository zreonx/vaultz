import { useId } from "react";

/**
 * Lightweight architectural emerald ledger backdrop for the authenticated web workspace shell.
 * Zero CSS blur filters or CSS mask-image overhead — relies solely on crisp inline SVG hairlines,
 * a lightweight radial wash, and a single GPU transform-only ledger tick.
 */
export function AppShellBackdrop() {
  const patternId = useId();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[210px] overflow-hidden"
    >
      {/* Subtle emerald horizon sheen anchored to top center */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 80% at 50% -10%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 72%)",
        }}
      />

      {/* Crisp 64px architectural hairline grid + tiny emerald intersection dots */}
      <svg
        className="h-full w-full opacity-80 dark:opacity-55"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke="var(--border)"
              strokeWidth="1"
              strokeOpacity="0.55"
            />
            <circle
              cx="0"
              cy="0"
              r="1"
              fill="var(--accent)"
              fillOpacity="0.26"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      {/* Single quiet horizontal emerald tick gliding along the upper grid track */}
      <span className="vaultz-beam vaultz-beam-x vaultz-beam-3 left-0 top-[64px] h-px w-36 opacity-65" />

      {/* Smooth linear fade back into --background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, transparent 35%, var(--background) 100%)",
        }}
      />
    </div>
  );
}

/**
 * Architectural top-edge specular highlight and whisper-soft horizon sheen for flagship summary cards.
 * Expects parent container to have `relative overflow-hidden` and inner content at `relative z-10`.
 */
export function LedgerCardFragment() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
    >
      {/* Crisp top-edge specular emerald hairline */}
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 4%, color-mix(in srgb, var(--accent) 42%, transparent) 28%, color-mix(in srgb, var(--accent) 72%, transparent) 50%, color-mix(in srgb, var(--accent) 42%, transparent) 72%, transparent 96%)",
        }}
      />

      {/* Whisper-soft, evenly centered top-horizon sheen */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 46% at 50% -8%, color-mix(in srgb, var(--accent) 7%, transparent) 0%, transparent 72%)",
        }}
      />

      {/* Subtle inner top bezel catch-light */}
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          boxShadow:
            "inset 0 1px 0 0 color-mix(in srgb, var(--accent) 14%, transparent)",
        }}
      />
    </div>
  );
}
