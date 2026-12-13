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
 * Smooth multi-layered diagonal emerald-to-teal surface gradient for flagship summary cards.
 * Expects parent container to have `relative overflow-hidden` and inner content at `relative z-10`.
 */
export function LedgerCardFragment() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
    >
      {/* Smooth diagonal emerald-to-teal surface gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, color-mix(in srgb, var(--accent) 11%, transparent) 0%, color-mix(in srgb, #14b8a6 5%, transparent) 48%, transparent 84%)",
        }}
      />

      {/* Subtle opposing top-right teal mist */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 60% at 92% 0%, color-mix(in srgb, #2dd4bf 7%, transparent) 0%, transparent 72%)",
        }}
      />
    </div>
  );
}
