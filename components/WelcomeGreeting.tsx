"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import styles from "./WelcomeGreeting.module.css";

// Resets on every browser load / refresh and new visit, while preventing
// duplicate replays during client-side navigation in the same page load.
let playedThisPageLoad = false;

type Stage = "waiting" | "active" | "done";

interface Vec2 {
  x: number;
  y: number;
}

interface CubicSegment {
  p0: Vec2;
  p1: Vec2;
  p2: Vec2;
  p3: Vec2;
}

type PieceKind = "ribbon" | "star" | "sparkle" | "ring" | "circle" | "square";

interface BurstPiece {
  side: "left" | "right";
  kind: PieceKind;
  color: string;
  delay: number; // 0..0.14s stagger
  // Anchor inside the side cluster box (330x440 virtual coordinates)
  anchorX: number;
  anchorY: number;
  // Motion offsets in virtual cluster coordinates
  startDx: number;
  startDy: number;
  peakDx: number;
  peakDy: number;
  endDx: number;
  endDy: number;
  rotStart: number; // radians
  rotEnd: number; // radians
  // Shape params
  size: number;
  strokeWidth?: number;
  aspect?: number; // for elliptical rings
  tilt?: number; // static ellipse tilt in radians
  segments?: CubicSegment[];
}

const DEG = Math.PI / 180;

function seg(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
): CubicSegment {
  return {
    p0: { x: x0, y: y0 },
    p1: { x: x1, y: y1 },
    p2: { x: x2, y: y2 },
    p3: { x: x3, y: y3 },
  };
}

// 40 celebratory pieces (20 left + 20 right): ribbons, stars, rings, and sparkles
const PIECES: BurstPiece[] = [
  // ==================== LEFT CLUSTER (20) ====================
  // 1. Sky-Blue Curl Ribbon
  {
    side: "left",
    kind: "ribbon",
    color: "#38bdf8",
    delay: 0,
    anchorX: 78,
    anchorY: 326,
    startDx: -64,
    startDy: 70,
    peakDx: 42,
    peakDy: -136,
    endDx: 58,
    endDy: -166,
    rotStart: -24 * DEG,
    rotEnd: 14 * DEG,
    size: 1,
    strokeWidth: 11,
    segments: [
      seg(-50, 60, -30, 38, -36, 2, -12, -6),
      seg(-12, -6, 6, -12, 4, 16, -12, 18),
      seg(-12, 18, -26, 20, -22, -8, 58, -60),
    ],
  },
  // 2. Coral-Orange Tall Streamer
  {
    side: "left",
    kind: "ribbon",
    color: "#fb923c",
    delay: 0.03,
    anchorX: 120,
    anchorY: 332,
    startDx: -46,
    startDy: 80,
    peakDx: 58,
    peakDy: -146,
    endDx: 74,
    endDy: -176,
    rotStart: -16 * DEG,
    rotEnd: 16 * DEG,
    size: 1,
    strokeWidth: 10,
    segments: [seg(-28, 72, -4, 30, 6, -12, -18, -70)],
  },
  // 3. Golden-Yellow Bottom Arc Ribbon
  {
    side: "left",
    kind: "ribbon",
    color: "#facc15",
    delay: 0.02,
    anchorX: 66,
    anchorY: 388,
    startDx: -58,
    startDy: 48,
    peakDx: 28,
    peakDy: -74,
    endDx: 44,
    endDy: -98,
    rotStart: -14 * DEG,
    rotEnd: 12 * DEG,
    size: 1,
    strokeWidth: 12,
    segments: [seg(-50, 18, -18, -2, 16, -6, 50, 8)],
  },
  // 4. White Accent Ribbon Curl
  {
    side: "left",
    kind: "ribbon",
    color: "#f8fafc",
    delay: 0.05,
    anchorX: 40,
    anchorY: 296,
    startDx: -40,
    startDy: 54,
    peakDx: 24,
    peakDy: -124,
    endDx: 34,
    endDy: -152,
    rotStart: -20 * DEG,
    rotEnd: 28 * DEG,
    size: 1,
    strokeWidth: 9,
    segments: [seg(-12, -22, -12, 8, -8, 18, 14, 12)],
  },
  // 5. Upper Lavender/Violet Curved Ribbon
  {
    side: "left",
    kind: "ribbon",
    color: "#c084fc",
    delay: 0.04,
    anchorX: 98,
    anchorY: 274,
    startDx: -52,
    startDy: 68,
    peakDx: 16,
    peakDy: -208,
    endDx: 30,
    endDy: -242,
    rotStart: -28 * DEG,
    rotEnd: 16 * DEG,
    size: 1,
    strokeWidth: 10,
    segments: [seg(-38, 42, -26, -2, 6, -28, 42, -36)],
  },
  // 6. Mid-Left Golden Wave Ribbon
  {
    side: "left",
    kind: "ribbon",
    color: "#fbbf24",
    delay: 0.07,
    anchorX: 152,
    anchorY: 368,
    startDx: -38,
    startDy: 60,
    peakDx: 50,
    peakDy: -78,
    endDx: 66,
    endDy: -102,
    rotStart: -12 * DEG,
    rotEnd: 24 * DEG,
    size: 1,
    strokeWidth: 9,
    segments: [seg(-28, 32, -20, 4, 6, 2, 32, -34)],
  },
  // 7. Coral-Orange Rounded 5-Point Star
  {
    side: "left",
    kind: "star",
    color: "#fb7185",
    delay: 0.02,
    anchorX: 48,
    anchorY: 294,
    startDx: -38,
    startDy: 56,
    peakDx: 32,
    peakDy: -176,
    endDx: 44,
    endDy: -208,
    rotStart: -35 * DEG,
    rotEnd: 34 * DEG,
    size: 14,
  },
  // 8. Medium Orange 5-Point Star
  {
    side: "left",
    kind: "star",
    color: "#fb923c",
    delay: 0.07,
    anchorX: 122,
    anchorY: 294,
    startDx: -52,
    startDy: 64,
    peakDx: 60,
    peakDy: -196,
    endDx: 78,
    endDy: -226,
    rotStart: 15 * DEG,
    rotEnd: -40 * DEG,
    size: 10.5,
  },
  // 9. Lower Golden 5-Point Star
  {
    side: "left",
    kind: "star",
    color: "#facc15",
    delay: 0.1,
    anchorX: 48,
    anchorY: 388,
    startDx: -36,
    startDy: 40,
    peakDx: 10,
    peakDy: -62,
    endDx: 20,
    endDy: -86,
    rotStart: -20 * DEG,
    rotEnd: 45 * DEG,
    size: 8.5,
  },
  // 10. Upper Sky-Blue 5-Point Star
  {
    side: "left",
    kind: "star",
    color: "#38bdf8",
    delay: 0.08,
    anchorX: 20,
    anchorY: 268,
    startDx: -34,
    startDy: 48,
    peakDx: -10,
    peakDy: -190,
    endDx: -18,
    endDy: -220,
    rotStart: 10 * DEG,
    rotEnd: -34 * DEG,
    size: 8.5,
  },
  // 11. Sky-Blue Tilted Hollow Ring
  {
    side: "left",
    kind: "ring",
    color: "#38bdf8",
    delay: 0.04,
    anchorX: 24,
    anchorY: 356,
    startDx: -42,
    startDy: 42,
    peakDx: -8,
    peakDy: -102,
    endDx: -16,
    endDy: -130,
    rotStart: -24 * DEG,
    rotEnd: 24 * DEG,
    size: 13,
    aspect: 1.3,
    tilt: 20 * DEG,
    strokeWidth: 8.5,
  },
  // 12. Golden Hollow Ring
  {
    side: "left",
    kind: "ring",
    color: "#facc15",
    delay: 0.06,
    anchorX: 98,
    anchorY: 328,
    startDx: -32,
    startDy: 44,
    peakDx: 38,
    peakDy: -210,
    endDx: 52,
    endDy: -242,
    rotStart: 0,
    rotEnd: 40 * DEG,
    size: 10.5,
    aspect: 1,
    strokeWidth: 6.5,
  },
  // 13. Coral-Pink Small Ring
  {
    side: "left",
    kind: "ring",
    color: "#fb7185",
    delay: 0.09,
    anchorX: 130,
    anchorY: 374,
    startDx: -30,
    startDy: 36,
    peakDx: 50,
    peakDy: -48,
    endDx: 64,
    endDy: -70,
    rotStart: -15 * DEG,
    rotEnd: 32 * DEG,
    size: 8.5,
    aspect: 1,
    strokeWidth: 5.5,
  },
  // 14. Magenta 4-Point Cross Sparkle
  {
    side: "left",
    kind: "sparkle",
    color: "#ec4899",
    delay: 0.04,
    anchorX: 74,
    anchorY: 320,
    startDx: -30,
    startDy: 46,
    peakDx: 60,
    peakDy: -138,
    endDx: 76,
    endDy: -166,
    rotStart: 0,
    rotEnd: 42 * DEG,
    size: 13,
  },
  // 15. Golden 4-Point Cross Sparkle
  {
    side: "left",
    kind: "sparkle",
    color: "#fde047",
    delay: 0.06,
    anchorX: 30,
    anchorY: 332,
    startDx: -28,
    startDy: 40,
    peakDx: -12,
    peakDy: -144,
    endDx: -20,
    endDy: -172,
    rotStart: 10 * DEG,
    rotEnd: -38 * DEG,
    size: 10.5,
  },
  // 16. Cyan 4-Point Cross Sparkle
  {
    side: "left",
    kind: "sparkle",
    color: "#38bdf8",
    delay: 0.09,
    anchorX: 98,
    anchorY: 280,
    startDx: -34,
    startDy: 52,
    peakDx: 68,
    peakDy: -234,
    endDx: 84,
    endDy: -262,
    rotStart: 0,
    rotEnd: 54 * DEG,
    size: 9,
  },
  // 17. Crisp White 4-Point Cross Sparkle
  {
    side: "left",
    kind: "sparkle",
    color: "#f8fafc",
    delay: 0.11,
    anchorX: 88,
    anchorY: 378,
    startDx: -26,
    startDy: 36,
    peakDx: 42,
    peakDy: -58,
    endDx: 56,
    endDy: -80,
    rotStart: 15 * DEG,
    rotEnd: -36 * DEG,
    size: 8,
  },
  // 18. Rounded Blue Square
  {
    side: "left",
    kind: "square",
    color: "#38bdf8",
    delay: 0.05,
    anchorX: 104,
    anchorY: 304,
    startDx: -42,
    startDy: 60,
    peakDx: 48,
    peakDy: -182,
    endDx: 64,
    endDy: -212,
    rotStart: -20 * DEG,
    rotEnd: 52 * DEG,
    size: 18,
  },
  // 19. Prominent Golden Circle
  {
    side: "left",
    kind: "circle",
    color: "#facc15",
    delay: 0.08,
    anchorX: 24,
    anchorY: 348,
    startDx: -38,
    startDy: 42,
    peakDx: -14,
    peakDy: -82,
    endDx: -22,
    endDy: -108,
    rotStart: 0,
    rotEnd: 0,
    size: 10,
  },
  // 20. Small Orange Circle
  {
    side: "left",
    kind: "circle",
    color: "#fb923c",
    delay: 0.07,
    anchorX: 140,
    anchorY: 350,
    startDx: -48,
    startDy: 44,
    peakDx: 72,
    peakDy: -116,
    endDx: 92,
    endDy: -140,
    rotStart: 0,
    rotEnd: 0,
    size: 6,
  },

  // ==================== RIGHT CLUSTER (20) ====================
  // 1. Coral-Orange S-Curve Ribbon
  {
    side: "right",
    kind: "ribbon",
    color: "#fb923c",
    delay: 0.01,
    anchorX: 194,
    anchorY: 326,
    startDx: 60,
    startDy: 70,
    peakDx: -52,
    peakDy: -134,
    endDx: -70,
    endDy: -164,
    rotStart: 20 * DEG,
    rotEnd: -18 * DEG,
    size: 1,
    strokeWidth: 11,
    segments: [seg(52, 66, 58, 26, 34, -2, -2, -20), seg(-2, -20, -30, -34, -46, -48, -58, -62)],
  },
  // 2. Large Golden-Yellow Upper Arc Ribbon
  {
    side: "right",
    kind: "ribbon",
    color: "#facc15",
    delay: 0.03,
    anchorX: 222,
    anchorY: 294,
    startDx: 52,
    startDy: 76,
    peakDx: -40,
    peakDy: -164,
    endDx: -56,
    endDy: -196,
    rotStart: 16 * DEG,
    rotEnd: -20 * DEG,
    size: 1,
    strokeWidth: 11,
    segments: [seg(42, 68, 52, 8, 22, -48, -48, -66)],
  },
  // 3. Vertical-Arc Golden Bottom Ribbon
  {
    side: "right",
    kind: "ribbon",
    color: "#fbbf24",
    delay: 0.02,
    anchorX: 274,
    anchorY: 374,
    startDx: 40,
    startDy: 54,
    peakDx: -32,
    peakDy: -80,
    endDx: -46,
    endDy: -104,
    rotStart: 12 * DEG,
    rotEnd: -12 * DEG,
    size: 1,
    strokeWidth: 12,
    segments: [seg(-4, 40, 0, 14, 4, -12, 8, -38)],
  },
  // 4. White Curved Accent
  {
    side: "right",
    kind: "ribbon",
    color: "#f8fafc",
    delay: 0.06,
    anchorX: 230,
    anchorY: 298,
    startDx: 42,
    startDy: 56,
    peakDx: -38,
    peakDy: -150,
    endDx: -52,
    endDy: -182,
    rotStart: 15 * DEG,
    rotEnd: -36 * DEG,
    size: 1,
    strokeWidth: 8,
    segments: [seg(-9, 16, 3, 8, 7, -4, 5, -16)],
  },
  // 5. Sky-Blue Sweeping Curl Ribbon
  {
    side: "right",
    kind: "ribbon",
    color: "#38bdf8",
    delay: 0.04,
    anchorX: 262,
    anchorY: 294,
    startDx: 56,
    startDy: 64,
    peakDx: -14,
    peakDy: -194,
    endDx: -28,
    endDy: -228,
    rotStart: 26 * DEG,
    rotEnd: -18 * DEG,
    size: 1,
    strokeWidth: 10,
    segments: [
      seg(46, 50, 32, 18, 10, 14, 4, -6),
      seg(4, -6, -2, -24, 20, -30, 24, -14),
      seg(24, -14, 28, 2, 0, 8, -38, -42),
    ],
  },
  // 6. Lower Lavender/Violet Arc Ribbon
  {
    side: "right",
    kind: "ribbon",
    color: "#c084fc",
    delay: 0.07,
    anchorX: 186,
    anchorY: 382,
    startDx: 46,
    startDy: 44,
    peakDx: -62,
    peakDy: -62,
    endDx: -82,
    endDy: -84,
    rotStart: 16 * DEG,
    rotEnd: -20 * DEG,
    size: 1,
    strokeWidth: 10,
    segments: [seg(38, 24, 12, 4, -16, -4, -40, 8)],
  },
  // 7. Coral-Orange Rounded 5-Point Star
  {
    side: "right",
    kind: "star",
    color: "#fb7185",
    delay: 0.03,
    anchorX: 264,
    anchorY: 292,
    startDx: 38,
    startDy: 54,
    peakDx: -42,
    peakDy: -170,
    endDx: -58,
    endDy: -202,
    rotStart: 32 * DEG,
    rotEnd: -36 * DEG,
    size: 13.5,
  },
  // 8. Golden 5-Point Star
  {
    side: "right",
    kind: "star",
    color: "#facc15",
    delay: 0.06,
    anchorX: 206,
    anchorY: 320,
    startDx: 48,
    startDy: 52,
    peakDx: -70,
    peakDy: -192,
    endDx: -88,
    endDy: -224,
    rotStart: -16 * DEG,
    rotEnd: 38 * DEG,
    size: 10.5,
  },
  // 9. Small Orange 5-Point Star
  {
    side: "right",
    kind: "star",
    color: "#fb923c",
    delay: 0.09,
    anchorX: 308,
    anchorY: 268,
    startDx: 30,
    startDy: 44,
    peakDx: 8,
    peakDy: -184,
    endDx: 16,
    endDy: -216,
    rotStart: 14 * DEG,
    rotEnd: -42 * DEG,
    size: 8.5,
  },
  // 10. Small Sky-Blue 5-Point Star
  {
    side: "right",
    kind: "star",
    color: "#38bdf8",
    delay: 0.1,
    anchorX: 256,
    anchorY: 388,
    startDx: 32,
    startDy: 38,
    peakDx: -46,
    peakDy: -60,
    endDx: -60,
    endDy: -82,
    rotStart: -20 * DEG,
    rotEnd: 36 * DEG,
    size: 8,
  },
  // 11. Prominent Sky-Blue Oval Hollow Ring
  {
    side: "right",
    kind: "ring",
    color: "#38bdf8",
    delay: 0.05,
    anchorX: 290,
    anchorY: 378,
    startDx: 44,
    startDy: 46,
    peakDx: -26,
    peakDy: -92,
    endDx: -40,
    endDy: -120,
    rotStart: 24 * DEG,
    rotEnd: -28 * DEG,
    size: 13.5,
    aspect: 1.35,
    tilt: -18 * DEG,
    strokeWidth: 9.5,
  },
  // 12. Golden Hollow Ring
  {
    side: "right",
    kind: "ring",
    color: "#facc15",
    delay: 0.07,
    anchorX: 230,
    anchorY: 336,
    startDx: 36,
    startDy: 48,
    peakDx: -40,
    peakDy: -214,
    endDx: -54,
    endDy: -246,
    rotStart: 0,
    rotEnd: -40 * DEG,
    size: 10.5,
    aspect: 1,
    strokeWidth: 6.5,
  },
  // 13. Magenta/Pink Small Hollow Ring
  {
    side: "right",
    kind: "ring",
    color: "#ec4899",
    delay: 0.09,
    anchorX: 200,
    anchorY: 374,
    startDx: 32,
    startDy: 36,
    peakDx: -56,
    peakDy: -52,
    endDx: -70,
    endDy: -74,
    rotStart: 15 * DEG,
    rotEnd: -32 * DEG,
    size: 8.5,
    aspect: 1,
    strokeWidth: 5.5,
  },
  // 14. Magenta/Pink 4-Point Cross Sparkle
  {
    side: "right",
    kind: "sparkle",
    color: "#ec4899",
    delay: 0.04,
    anchorX: 296,
    anchorY: 284,
    startDx: 34,
    startDy: 46,
    peakDx: -30,
    peakDy: -154,
    endDx: -44,
    endDy: -184,
    rotStart: 0,
    rotEnd: -45 * DEG,
    size: 12,
  },
  // 15. Golden 4-Point Cross Sparkle
  {
    side: "right",
    kind: "sparkle",
    color: "#fde047",
    delay: 0.07,
    anchorX: 226,
    anchorY: 284,
    startDx: 38,
    startDy: 52,
    peakDx: -62,
    peakDy: -226,
    endDx: -78,
    endDy: -254,
    rotStart: -12 * DEG,
    rotEnd: 46 * DEG,
    size: 10.5,
  },
  // 16. White 4-Point Cross Sparkle
  {
    side: "right",
    kind: "sparkle",
    color: "#f8fafc",
    delay: 0.1,
    anchorX: 274,
    anchorY: 332,
    startDx: 32,
    startDy: 42,
    peakDx: 10,
    peakDy: -136,
    endDx: 18,
    endDy: -164,
    rotStart: 0,
    rotEnd: 40 * DEG,
    size: 8.5,
  },
  // 17. Cyan 4-Point Cross Sparkle
  {
    side: "right",
    kind: "sparkle",
    color: "#38bdf8",
    delay: 0.08,
    anchorX: 208,
    anchorY: 358,
    startDx: 34,
    startDy: 38,
    peakDx: -64,
    peakDy: -112,
    endDx: -80,
    endDy: -138,
    rotStart: 15 * DEG,
    rotEnd: -38 * DEG,
    size: 8.5,
  },
  // 18. Rounded Coral-Orange Square
  {
    side: "right",
    kind: "square",
    color: "#fb923c",
    delay: 0.05,
    anchorX: 248,
    anchorY: 286,
    startDx: 38,
    startDy: 54,
    peakDx: -54,
    peakDy: -194,
    endDx: -70,
    endDy: -224,
    rotStart: 20 * DEG,
    rotEnd: -50 * DEG,
    size: 18,
  },
  // 19. Prominent Golden Circle
  {
    side: "right",
    kind: "circle",
    color: "#facc15",
    delay: 0.04,
    anchorX: 300,
    anchorY: 348,
    startDx: 40,
    startDy: 48,
    peakDx: -30,
    peakDy: -116,
    endDx: -44,
    endDy: -144,
    rotStart: 0,
    rotEnd: 0,
    size: 13,
  },
  // 20. Small Sky-Blue Circle
  {
    side: "right",
    kind: "circle",
    color: "#38bdf8",
    delay: 0.08,
    anchorX: 262,
    anchorY: 358,
    startDx: 36,
    startDy: 42,
    peakDx: -62,
    peakDy: -124,
    endDx: -80,
    endDy: -150,
    rotStart: 0,
    rotEnd: 0,
    size: 6.5,
  },
];

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function drawPartialSegments(
  ctx: CanvasRenderingContext2D,
  segments: CubicSegment[],
  progress: number,
) {
  if (progress <= 0 || segments.length === 0) return;

  const total = segments.length;
  const scaled = clamp01(progress) * total;

  ctx.beginPath();
  ctx.moveTo(segments[0].p0.x, segments[0].p0.y);

  for (let i = 0; i < total; i++) {
    const localT = clamp01(scaled - i);
    if (localT <= 0) break;

    const { p0, p1, p2, p3 } = segments[i];
    if (localT >= 1) {
      ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    } else {
      // Exact De Casteljau split with zero per-frame object allocations
      const p01x = lerp(p0.x, p1.x, localT);
      const p01y = lerp(p0.y, p1.y, localT);
      const p12x = lerp(p1.x, p2.x, localT);
      const p12y = lerp(p1.y, p2.y, localT);
      const p23x = lerp(p2.x, p3.x, localT);
      const p23y = lerp(p2.y, p3.y, localT);
      const p012x = lerp(p01x, p12x, localT);
      const p012y = lerp(p01y, p12y, localT);
      const p123x = lerp(p12x, p23x, localT);
      const p123y = lerp(p12y, p23y, localT);
      const p0123x = lerp(p012x, p123x, localT);
      const p0123y = lerp(p012y, p123y, localT);
      ctx.bezierCurveTo(p01x, p01y, p012x, p012y, p0123x, p0123y);
      break;
    }
  }

  ctx.stroke();
}

function drawRoundedStar(
  ctx: CanvasRenderingContext2D,
  radius: number,
  color: string,
) {
  const inner = radius * 0.44;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, radius * 0.2);
  ctx.lineJoin = "round";
  ctx.fill();
  ctx.stroke();
}

function drawCrossSparkle(
  ctx: CanvasRenderingContext2D,
  radius: number,
  color: string,
) {
  const waist = radius * 0.26;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(waist * 0.65, -waist * 0.65, radius, 0);
  ctx.quadraticCurveTo(waist * 0.65, waist * 0.65, 0, radius);
  ctx.quadraticCurveTo(-waist * 0.65, waist * 0.65, -radius, 0);
  ctx.quadraticCurveTo(-waist * 0.65, -waist * 0.65, 0, -radius);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, radius * 0.16);
  ctx.lineJoin = "round";
  ctx.fill();
  ctx.stroke();
}

function drawRoundedSquare(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
) {
  const half = size / 2;
  const r = size * 0.24;
  ctx.beginPath();
  ctx.roundRect(-half, -half, size, size, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export default function WelcomeGreeting() {
  const pathname = usePathname();
  const [stage, setStage] = useState<Stage>("waiting");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimerRef = useRef<number | null>(null);

  const cleanupAnimation = useCallback(() => {
    if (startTimerRef.current !== null) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    if (playedThisPageLoad) {
      rafRef.current = window.requestAnimationFrame(() => setStage("done"));
      return () => cleanupAnimation();
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Trigger right after Hero's main heading & role finish entering
    const startDelayMs = prefersReducedMotion ? 500 : 650;

    startTimerRef.current = window.setTimeout(() => {
      playedThisPageLoad = true;
      setStage("active");
    }, startDelayMs);

    return () => {
      cleanupAnimation();
    };
  }, [pathname, cleanupAnimation]);

  useEffect(() => {
    if (pathname !== "/" || stage === "done") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      if (stage === "active") {
        rafRef.current = window.requestAnimationFrame(() => setStage("done"));
      }
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const totalDurationSec = prefersReducedMotion ? 0.95 : 1.65;

    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;

    // Pre-size canvas during "waiting" so frame 1 at 650ms has zero allocation hitch
    const updateCanvasSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssWidth = window.innerWidth;
      cssHeight = Math.max(240, window.innerHeight - 64);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize, { passive: true });

    if (stage !== "active") {
      return () => {
        window.removeEventListener("resize", updateCanvasSize);
      };
    }

    let startTime: number | null = null;

    const renderFrame = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsedSec = (timestamp - startTime) / 1000;

      if (elapsedSec >= totalDurationSec) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setStage("done");
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      // Centered frame matching Hero dimensions
      const frameW = Math.min(cssWidth, 1140);
      const frameH = Math.min(cssHeight, 560);
      const frameLeft = (cssWidth - frameW) / 2;
      const frameTop = (cssHeight - frameH) / 2;

      const isMobile = cssWidth < 768;
      const clusterScale = isMobile
        ? Math.max(0.58, Math.min(0.76, cssWidth / 520))
        : Math.max(0.84, Math.min(1, frameW / 1100));

      const leftOriginX = frameLeft;
      const rightOriginX = frameLeft + frameW - 330 * clusterScale;
      const originY = frameTop + frameH - 440 * clusterScale - frameH * 0.02;

      for (let i = 0; i < PIECES.length; i++) {
        const piece = PIECES[i];
        const localSec = elapsedSec - piece.delay;
        if (localSec < 0) continue;

        const lifeDuration = totalDurationSec - piece.delay;
        const p = clamp01(localSec / lifeDuration);

        let dx = piece.peakDx;
        let dy = piece.peakDy;
        let scale = 1;
        let rot = piece.rotEnd;
        let alpha = 0.55;
        let ribbonDraw = 1;

        if (!prefersReducedMotion) {
          // Single continuous trajectory: snappy burst into smooth non-stop drift
          const burst = easeOutQuart(clamp01(p / 0.52));
          const motionT = burst * 0.74 + p * 0.26;
          dx = lerp(piece.startDx, piece.endDx, motionT);
          dy = lerp(piece.startDy, piece.endDy, motionT);

          const rotT = easeOutCubic(p) * 0.8 + p * 0.2;
          rot = lerp(piece.rotStart, piece.rotEnd, rotT);

          scale =
            p < 0.26
              ? lerp(0.35, 1.03, easeOutCubic(p / 0.26))
              : lerp(1.03, 0.92, (p - 0.26) / 0.74);

          alpha = p < 0.1 ? p / 0.1 : 1 - smoothstep(0.52, 1.0, p);

          if (piece.kind === "ribbon") {
            ribbonDraw = easeOutCubic(clamp01(localSec / 0.42));
          } else if (piece.kind === "star" || piece.kind === "sparkle") {
            scale *= 1 + Math.sin(localSec * 9) * 0.08;
          }
        } else {
          alpha = p < 0.2 ? (p / 0.2) * 0.55 : p > 0.75 ? ((1 - p) / 0.25) * 0.55 : 0.55;
          scale = 0.9;
        }

        if (alpha <= 0.01) continue;

        const baseOriginX = piece.side === "left" ? leftOriginX : rightOriginX;
        const px = baseOriginX + (piece.anchorX + dx) * clusterScale;
        const py = originY + (piece.anchorY + dy) * clusterScale;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.scale(clusterScale * scale, clusterScale * scale);

        if (piece.kind === "ribbon" && piece.segments) {
          ctx.strokeStyle = piece.color;
          ctx.lineWidth = piece.strokeWidth ?? 10;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          drawPartialSegments(ctx, piece.segments, ribbonDraw);
        } else if (piece.kind === "star") {
          drawRoundedStar(ctx, piece.size, piece.color);
        } else if (piece.kind === "sparkle") {
          drawCrossSparkle(ctx, piece.size, piece.color);
        } else if (piece.kind === "ring") {
          ctx.save();
          if (piece.tilt) ctx.rotate(piece.tilt);
          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            piece.size,
            piece.size * (piece.aspect ?? 1),
            0,
            0,
            Math.PI * 2,
          );
          ctx.strokeStyle = piece.color;
          ctx.lineWidth = piece.strokeWidth ?? 7;
          ctx.stroke();
          ctx.restore();
        } else if (piece.kind === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, piece.size, 0, Math.PI * 2);
          ctx.fillStyle = piece.color;
          ctx.fill();
        } else if (piece.kind === "square") {
          drawRoundedSquare(ctx, piece.size, piece.color);
        }

        ctx.restore();
      }

      rafRef.current = window.requestAnimationFrame(renderFrame);
    };

    rafRef.current = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener("resize", updateCanvasSize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [pathname, stage]);

  if (pathname !== "/" || stage === "done") {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      aria-hidden="true"
    />
  );
}
