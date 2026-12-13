import { useId } from "react";
import { cn } from "@/lib/utils/cn";

interface VaultzLogoProps {
  size?: number;
  className?: string;
  decorative?: boolean;
}

/**
 * Minimalist rounded geometric Vaultz brand mark.
 * Deep obsidian squircle with a 2-layer interlocking emerald "V" and keystone dot.
 */
export function VaultzLogo({
  size = 32,
  className,
  decorative = true,
}: VaultzLogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `vaultz-bg-${uid}`;
  const glowId = `vaultz-glow-${uid}`;
  const armLeftId = `vaultz-arm-l-${uid}`;
  const armRightId = `vaultz-arm-r-${uid}`;
  const dotId = `vaultz-dot-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="none"
      className={cn("shrink-0 select-none", className)}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Vaultz"}
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="64"
          y1="32"
          x2="448"
          y2="480"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#17222B" />
          <stop offset="55%" stopColor="#0E151B" />
          <stop offset="100%" stopColor="#080C10" />
        </linearGradient>
        <radialGradient
          id={glowId}
          cx="50%"
          cy="22%"
          r="60%"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={armLeftId}
          x1="156"
          y1="168"
          x2="256"
          y2="348"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#48B593" />
          <stop offset="58%" stopColor="#276B55" />
          <stop offset="100%" stopColor="#10362A" />
        </linearGradient>
        <linearGradient
          id={armRightId}
          x1="252"
          y1="352"
          x2="360"
          y2="164"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2D7B62" />
          <stop offset="52%" stopColor="#479980" />
          <stop offset="100%" stopColor="#84F0CB" />
        </linearGradient>
        <linearGradient
          id={dotId}
          x1="238"
          y1="154"
          x2="274"
          y2="196"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#BFFAE4" />
          <stop offset="100%" stopColor="#479980" />
        </linearGradient>
      </defs>

      <rect x="16" y="16" width="480" height="480" rx="116" fill={`url(#${bgId})`} />
      <rect x="16" y="16" width="480" height="480" rx="116" fill={`url(#${glowId})`} />
      <rect
        x="17"
        y="17"
        width="478"
        height="478"
        rx="115"
        stroke="#FFFFFF"
        strokeOpacity="0.09"
        strokeWidth="2"
      />

      <line
        x1="156"
        y1="168"
        x2="256"
        y2="348"
        stroke={`url(#${armLeftId})`}
        strokeWidth="60"
        strokeLinecap="round"
      />
      <line
        x1="256"
        y1="348"
        x2="356"
        y2="168"
        stroke={`url(#${armRightId})`}
        strokeWidth="60"
        strokeLinecap="round"
      />
      <circle cx="256" cy="174" r="24" fill={`url(#${dotId})`} />
    </svg>
  );
}
