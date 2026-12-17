"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

interface TrailParticle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  color: string;
  opacity: number;
}

const COLORS = ["#7F5AF0", "#2CB9FF"] as const;
const STEP_MS = 1000 / 60;

/**
 * Exact luminous cursor particle trail matching vybelang.org:
 * smoothed 0.15-lerp emitter, 50/50 #7F5AF0 & #2CB9FF particles,
 * radius [1, 3) px, drift [-0.375, +0.375) px/frame, 0.015/frame decay,
 * 10px shadow glow, and screen blend mode with HiDPI clarity.
 */
export default function CursorTrail() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (isAdminRoute) return;
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const finePointer = window.matchMedia("(pointer: fine)");
    if (prefersReducedMotion.matches || !finePointer.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const particles: TrailParticle[] = [];
    const mouse = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let hasPointer = false;
    let rafId: number | null = null;
    let lastTimestamp = performance.now();
    let spawnAccumulator = 0;

    const spawnParticle = () => {
      particles.push({
        x: pos.x,
        y: pos.y,
        size: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 1.5,
        speedY: (Math.random() - 0.5) * 1.5,
        color: Math.random() > 0.5 ? COLORS[0] : COLORS[1],
        opacity: 1,
      });
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(48, Math.max(0, now - lastTimestamp));
      lastTimestamp = now;
      const dtScale = dt / STEP_MS;

      ctx.clearRect(0, 0, width, height);

      if (hasPointer) {
        const lerp = 1 - Math.pow(1 - 0.15, dtScale);
        pos.x += (mouse.x - pos.x) * lerp;
        pos.y += (mouse.y - pos.y) * lerp;

        const isMoving =
          Math.abs(mouse.x - pos.x) > 0.1 || Math.abs(mouse.y - pos.y) > 0.1;

        if (isMoving) {
          spawnAccumulator += dt;
          if (spawnAccumulator >= STEP_MS - 1.6) {
            spawnAccumulator = Math.max(0, spawnAccumulator - STEP_MS);
            spawnParticle();
          }
        } else {
          spawnAccumulator = 0;
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.speedX * 0.5 * dtScale;
        p.y += p.speedY * 0.5 * dtScale;
        p.opacity -= 0.015 * dtScale;

        if (p.opacity <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.opacity;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      const stillCatchingUp =
        hasPointer &&
        (Math.abs(mouse.x - pos.x) > 0.1 || Math.abs(mouse.y - pos.y) > 0.1);

      if (particles.length > 0 || stillCatchingUp) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const ensureLoopRunning = () => {
      if (rafId === null) {
        lastTimestamp = performance.now();
        spawnAccumulator = STEP_MS;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (
        event.pointerType &&
        event.pointerType !== "mouse" &&
        event.pointerType !== "pen"
      ) {
        return;
      }

      mouse.x = event.clientX;
      mouse.y = event.clientY;

      if (!hasPointer) {
        pos.x = mouse.x;
        pos.y = mouse.y;
        hasPointer = true;
        spawnParticle();
      }

      ensureLoopRunning();
    };

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", handlePointerMove);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990]"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
