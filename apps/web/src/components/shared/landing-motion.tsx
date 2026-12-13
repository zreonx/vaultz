"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";

const EASE_ARCHITECTURAL = [0.22, 1, 0.36, 1] as const;

type Rgb = readonly [number, number, number];

interface Palette {
  background: Rgb;
  border: Rgb;
  accent: Rgb;
  muted: Rgb;
  isDark: boolean;
}

function parseCssColor(raw: string, fallback: Rgb): Rgb {
  const value = raw.trim();
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    if (hex.length === 3) {
      const r = parseInt((hex.charAt(0) || "0") + (hex.charAt(0) || "0"), 16);
      const g = parseInt((hex.charAt(1) || "0") + (hex.charAt(1) || "0"), 16);
      const b = parseInt((hex.charAt(2) || "0") + (hex.charAt(2) || "0"), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return [r, g, b];
      }
    }
    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return [r, g, b];
      }
    }
  }
  const rgbMatch = value.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (rgbMatch) {
    return [
      Number(rgbMatch[1] ?? fallback[0]),
      Number(rgbMatch[2] ?? fallback[1]),
      Number(rgbMatch[3] ?? fallback[2]),
    ];
  }
  return fallback;
}

function readThemePalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const bg = parseCssColor(styles.getPropertyValue("--background"), [246, 245, 242]);
  const isDark = bg[0] + bg[1] + bg[2] < 380;
  return {
    background: bg,
    border: parseCssColor(
      styles.getPropertyValue("--border"),
      isDark ? [39, 43, 49] : [230, 228, 221]
    ),
    accent: parseCssColor(
      styles.getPropertyValue("--accent"),
      isDark ? [71, 153, 128] : [42, 107, 88]
    ),
    muted: parseCssColor(
      styles.getPropertyValue("--muted-foreground"),
      isDark ? [150, 147, 140] : [110, 106, 99]
    ),
    isDark,
  };
}

function rgba(color: Rgb, alpha: number): string {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
}

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  y = 14,
  className,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay, ease: EASE_ARCHITECTURAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Lightweight static hairline grid + two transform-only beams for auth & onboarding screens.
 * Uses a simple CSS radial gradient overlay instead of expensive CSS mask-image compositing.
 */
export function HeroAmbientGrid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 bottom-0 z-0 overflow-hidden"
    >
      {/* Subtle emerald horizon sheen */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 18%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 72%)",
        }}
      />

      <svg
        className="h-full w-full opacity-75 dark:opacity-55"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="vaultz-hero-grid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke="var(--border)"
              strokeWidth="1"
              strokeOpacity="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#vaultz-hero-grid)" />
      </svg>

      {/* Calm architectural horizon curve */}
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-12 h-[420px] w-full opacity-70 dark:opacity-55"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M -60 360 C 310 330, 540 190, 840 215 C 1130 240, 1290 120, 1500 80"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.35"
          strokeOpacity="0.32"
          strokeLinecap="round"
        />
      </svg>

      <span className="vaultz-beam vaultz-beam-y vaultz-beam-1 left-[18%] top-0 h-28 w-px" />
      <span className="vaultz-beam vaultz-beam-y vaultz-beam-2 right-[22%] top-0 h-32 w-px" />

      {/* Cheap radial edge vignette back to --background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 50% 42%, transparent 30%, var(--background) 92%)",
        }}
      />
    </div>
  );
}

interface LedgerTrack {
  axis: "x" | "y";
  laneOffset: number;
  speed: number;
  length: number;
  phase: number;
}

const LEDGER_TRACKS: readonly LedgerTrack[] = [
  { axis: "y", laneOffset: 0.16, speed: 68, length: 96, phase: 0.12 },
  { axis: "y", laneOffset: 0.82, speed: 54, length: 112, phase: 0.58 },
  { axis: "x", laneOffset: 0.28, speed: 78, length: 120, phase: 0.25 },
  { axis: "x", laneOffset: 0.56, speed: 62, length: 108, phase: 0.72 },
  { axis: "y", laneOffset: 0.5, speed: 46, length: 84, phase: 0.42 },
];

interface WaveSpec {
  baseY: number;
  amp1: number;
  amp2: number;
  freq1: number;
  freq2: number;
  speed: number;
  lineAlphaLight: number;
  lineAlphaDark: number;
  fillAlphaLight: number;
  fillAlphaDark: number;
}

const BALANCE_WAVES: readonly WaveSpec[] = [
  {
    baseY: 0.58,
    amp1: 28,
    amp2: 14,
    freq1: 0.0028,
    freq2: 0.0056,
    speed: 0.52,
    lineAlphaLight: 0.26,
    lineAlphaDark: 0.34,
    fillAlphaLight: 0.06,
    fillAlphaDark: 0.09,
  },
  {
    baseY: 0.67,
    amp1: 22,
    amp2: 11,
    freq1: 0.0034,
    freq2: 0.0068,
    speed: 0.38,
    lineAlphaLight: 0.19,
    lineAlphaDark: 0.25,
    fillAlphaLight: 0.04,
    fillAlphaDark: 0.06,
  },
  {
    baseY: 0.46,
    amp1: 18,
    amp2: 9,
    freq1: 0.0022,
    freq2: 0.0049,
    speed: -0.32,
    lineAlphaLight: 0.14,
    lineAlphaDark: 0.2,
    fillAlphaLight: 0,
    fillAlphaDark: 0,
  },
];

/**
 * High-FPS HTML5 Canvas architectural ledger & calm cash-flow horizon animation.
 * Aligned strictly to Vaultz's Light/Dark palette, zero blur filters, zero CSS masks,
 * pauses automatically when off-screen or when tab is inactive.
 */
export function LandingBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let palette = readThemePalette();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let isTabActive = document.visibilityState === "visible";

    // Smoothed pointer coordinates inside container (negative when inactive)
    let targetX = -9999;
    let targetY = -9999;
    let pointerX = -9999;
    let pointerY = -9999;

    const gridSize = 64;
    const startTime = performance.now();

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    const drawFrame = (now: number) => {
      if (!isVisible || !isTabActive) {
        rafId = 0;
        return;
      }

      const elapsed = (now - startTime) * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Smoothly lerp pointer coordinates inside RAF without DOM side effects
      if (targetX > -1000) {
        if (pointerX < -1000) {
          pointerX = targetX;
          pointerY = targetY;
        } else {
          pointerX += (targetX - pointerX) * 0.14;
          pointerY += (targetY - pointerY) * 0.14;
        }
      }

      const { border, accent, background, muted, isDark } = palette;

      // 1. Crisp 64px architectural ledger grid with gentle radial falloff
      const gridAlpha = isDark ? 0.42 : 0.62;
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(border, gridAlpha);
      ctx.beginPath();
      for (let x = 0; x <= width; x += gridSize) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += gridSize) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Subtle ledger intersection dots + pointer proximity highlight
      const pointerActive = pointerX > -1000;
      const radiusSq = 210 * 210;
      for (let x = 0; x <= width; x += gridSize) {
        for (let y = 0; y <= height; y += gridSize) {
          let dotAlpha = isDark ? 0.18 : 0.22;
          let dotRadius = 1.1;
          let useAccent = false;

          if (pointerActive) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const distSq = dx * dx + dy * dy;
            if (distSq < radiusSq) {
              const strength = 1 - Math.sqrt(distSq) / 210;
              dotAlpha = 0.22 + strength * 0.6;
              dotRadius = 1.1 + strength * 1.4;
              useAccent = true;
            }
          }

          ctx.fillStyle = useAccent
            ? rgba(accent, dotAlpha)
            : rgba(muted, dotAlpha);
          ctx.beginPath();
          ctx.arc(x + 0.5, y + 0.5, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Calm emerald cash-flow horizon curves
      const stepX = width > 900 ? 28 : 22;
      for (const wave of BALANCE_WAVES) {
        const yBase = height * wave.baseY;
        const lineAlpha = isDark ? wave.lineAlphaDark : wave.lineAlphaLight;
        const fillAlpha = isDark ? wave.fillAlphaDark : wave.fillAlphaLight;

        ctx.beginPath();
        for (let x = 0; x <= width + stepX; x += stepX) {
          const clampedX = Math.min(x, width);
          const y =
            yBase +
            Math.sin(clampedX * wave.freq1 + elapsed * wave.speed) * wave.amp1 +
            Math.cos(clampedX * wave.freq2 - elapsed * wave.speed * 0.7) *
              wave.amp2;
          if (x === 0) {
            ctx.moveTo(clampedX, y);
          } else {
            ctx.lineTo(clampedX, y);
          }
        }

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = rgba(accent, lineAlpha);
        ctx.stroke();

        if (fillAlpha > 0) {
          ctx.lineTo(width, height);
          ctx.lineTo(0, height);
          ctx.closePath();
          const grad = ctx.createLinearGradient(0, yBase - 40, 0, height);
          grad.addColorStop(0, rgba(accent, fillAlpha));
          grad.addColorStop(1, rgba(accent, 0));
          ctx.fillStyle = grad;
          ctx.fill();
        }
      }

      // 3. Minimalist emerald ledger ticks traveling strictly along snapped grid lines
      ctx.lineWidth = 1.75;
      for (const track of LEDGER_TRACKS) {
        if (track.axis === "y") {
          const rawCol = Math.round((width * track.laneOffset) / gridSize);
          const x = Math.max(gridSize, rawCol * gridSize) + 0.5;
          const span = height + track.length * 2;
          const pos =
            ((elapsed * track.speed + track.phase * span) % span) -
            track.length;

          const grad = ctx.createLinearGradient(x, pos, x, pos + track.length);
          grad.addColorStop(0, rgba(accent, 0));
          grad.addColorStop(0.55, rgba(accent, isDark ? 0.65 : 0.55));
          grad.addColorStop(1, rgba(accent, 0));

          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x, pos);
          ctx.lineTo(x, pos + track.length);
          ctx.stroke();
        } else {
          const rawRow = Math.round((height * track.laneOffset) / gridSize);
          const y = Math.max(gridSize, rawRow * gridSize) + 0.5;
          const span = width + track.length * 2;
          const pos =
            ((elapsed * track.speed + track.phase * span) % span) -
            track.length;

          const grad = ctx.createLinearGradient(pos, y, pos + track.length, y);
          grad.addColorStop(0, rgba(accent, 0));
          grad.addColorStop(0.55, rgba(accent, isDark ? 0.6 : 0.5));
          grad.addColorStop(1, rgba(accent, 0));

          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(pos, y);
          ctx.lineTo(pos + track.length, y);
          ctx.stroke();
        }
      }

      // 4. Clean bottom & horizontal edge fade into --background
      const bottomFade = ctx.createLinearGradient(0, height * 0.55, 0, height);
      bottomFade.addColorStop(0, rgba(background, 0));
      bottomFade.addColorStop(1, rgba(background, 1));
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, height * 0.55, width, height * 0.45);

      const leftFade = ctx.createLinearGradient(0, 0, width * 0.14, 0);
      leftFade.addColorStop(0, rgba(background, 0.92));
      leftFade.addColorStop(1, rgba(background, 0));
      ctx.fillStyle = leftFade;
      ctx.fillRect(0, 0, width * 0.14, height);

      const rightFade = ctx.createLinearGradient(width * 0.86, 0, width, 0);
      rightFade.addColorStop(0, rgba(background, 0));
      rightFade.addColorStop(1, rgba(background, 0.92));
      ctx.fillStyle = rightFade;
      ctx.fillRect(width * 0.86, 0, width * 0.14, height);

      rafId = window.requestAnimationFrame(drawFrame);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabActive) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    syncSize();
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      palette = readThemePalette();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    const handleVisibilityChange = () => {
      isTabActive = document.visibilityState === "visible";
      if (isTabActive) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        targetX = x;
        targetY = y;
      } else {
        targetX = -9999;
        targetY = -9999;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[680px] overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

const SPARKLINE_POINTS = [
  { label: "May", x: 0, y: 54 },
  { label: "Jun", x: 76, y: 49 },
  { label: "Jul", x: 152, y: 42 },
  { label: "Aug", x: 228, y: 31 },
  { label: "Sep", x: 304, y: 22 },
  { label: "Oct", x: 380, y: 12 },
];

const SPARKLINE_PATH =
  "M 0 54 C 32 52, 48 51, 76 49 C 106 47, 124 45, 152 42 C 182 39, 198 34, 228 31 C 258 28, 276 25, 304 22 C 334 19, 354 15, 380 12";

const SPARKLINE_AREA = `${SPARKLINE_PATH} L 380 72 L 0 72 Z`;

export function SavingsSparkline() {
  const last = SPARKLINE_POINTS.at(-1) ?? { label: "Oct", x: 380, y: 12 };

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--background)]/55 px-4 py-3.5">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[var(--foreground)]">
            6-month net savings trend
          </span>
          <span className="text-[11px] font-medium text-[var(--accent)] tabular-nums">
            +11.4%
          </span>
        </div>
        <span className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
          May – Oct
        </span>
      </div>

      <svg
        viewBox="0 0 380 72"
        className="h-14 w-full overflow-visible"
        role="img"
        aria-label="Six-month upward savings trend from May to October"
      >
        <defs>
          <linearGradient id="vaultz-spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <line
          x1="0"
          y1="24"
          x2="380"
          y2="24"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <line
          x1="0"
          y1="52"
          x2="380"
          y2="52"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />

        <motion.path
          d={SPARKLINE_AREA}
          fill="url(#vaultz-spark-fill)"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE_ARCHITECTURAL }}
        />

        <motion.path
          d={SPARKLINE_PATH}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.25 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.05, ease: EASE_ARCHITECTURAL }}
        />

        <motion.circle
          cx={last.x}
          cy={last.y}
          r="6"
          fill="var(--accent)"
          fillOpacity="0.18"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4, delay: 0.9, ease: EASE_ARCHITECTURAL }}
        />
        <motion.circle
          cx={last.x}
          cy={last.y}
          r="3"
          fill="var(--accent)"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.35, delay: 0.85, ease: EASE_ARCHITECTURAL }}
        />
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] text-[var(--muted-foreground)] tabular-nums">
        {SPARKLINE_POINTS.map((point) => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}
