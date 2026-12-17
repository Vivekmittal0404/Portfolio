"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type ShieldReason = "tab-hidden" | "window-blur" | "capture-shortcut" | "print-blocked";

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    target.isContentEditable
  );
}

/**
 * Best-effort browser deterrent against screenshots, screen capture, printing,
 * context menus, and unauthorized copying on public portfolio routes.
 */
export default function ScreenProtection() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));
  const [shieldReason, setShieldReason] = useState<ShieldReason | null>(null);
  const captureTimerRef = useRef<number | null>(null);
  const blurCheckFrameRef = useRef<number | null>(null);

  const triggerTemporaryShield = useCallback((reason: ShieldReason, durationMs = 1800) => {
    setShieldReason(reason);
    if (captureTimerRef.current !== null) {
      window.clearTimeout(captureTimerRef.current);
    }
    captureTimerRef.current = window.setTimeout(() => {
      setShieldReason((current) => (current === reason ? null : current));
      captureTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    if (isAdminRoute) {
      document.documentElement.classList.remove("content-protected");
      return;
    }

    document.documentElement.classList.add("content-protected");

    const clearClipboardBestEffort = () => {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        void navigator.clipboard.writeText("").catch(() => undefined);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setShieldReason("tab-hidden");
      } else {
        setShieldReason((current) => (current === "tab-hidden" ? null : current));
      }
    };

    const handleWindowBlur = () => {
      if (blurCheckFrameRef.current !== null) {
        window.cancelAnimationFrame(blurCheckFrameRef.current);
      }
      // Defer one frame so document.activeElement reflects iframe focus (e.g., Resume PDF viewer).
      blurCheckFrameRef.current = window.requestAnimationFrame(() => {
        blurCheckFrameRef.current = null;
        if (document.activeElement instanceof HTMLIFrameElement) {
          return;
        }
        setShieldReason("window-blur");
      });
    };

    const handleWindowFocus = () => {
      if (blurCheckFrameRef.current !== null) {
        window.cancelAnimationFrame(blurCheckFrameRef.current);
        blurCheckFrameRef.current = null;
      }
      setShieldReason((current) =>
        current === "window-blur" || current === "tab-hidden" ? null : current
      );
    };

    const handleKeyGuard = (event: KeyboardEvent) => {
      const key = event.key?.toLowerCase() ?? "";
      const hasModifier = event.ctrlKey || event.metaKey;

      const isPrintScreen =
        event.key === "PrintScreen" ||
        event.code === "PrintScreen" ||
        event.keyCode === 44;

      const isCaptureCombo =
        (event.metaKey && event.shiftKey && ["s", "3", "4", "5"].includes(key)) ||
        (event.ctrlKey && event.shiftKey && key === "s");

      const isDevtoolsOrSourceCombo =
        event.key === "F12" ||
        (hasModifier && event.shiftKey && ["i", "j", "c"].includes(key)) ||
        (hasModifier && ["u", "s", "p"].includes(key));

      if (isPrintScreen || isCaptureCombo) {
        event.preventDefault();
        event.stopPropagation();
        clearClipboardBestEffort();
        triggerTemporaryShield("capture-shortcut", 2000);
        return;
      }

      if (isDevtoolsOrSourceCombo) {
        event.preventDefault();
        event.stopPropagation();
        if (key === "p") {
          triggerTemporaryShield("print-blocked", 1500);
        }
        return;
      }

      if (hasModifier && ["c", "x", "a"].includes(key) && !isEditableElement(event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const handleContextMenu = (event: MouseEvent) => {
      if (isEditableElement(event.target)) return;
      event.preventDefault();
    };

    const handleDragStart = (event: DragEvent) => {
      event.preventDefault();
    };

    const handleCopyOrCut = (event: ClipboardEvent) => {
      if (isEditableElement(event.target)) return;
      event.preventDefault();
    };

    const handleBeforePrint = () => {
      triggerTemporaryShield("print-blocked", 2000);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("keydown", handleKeyGuard, true);
    window.addEventListener("keyup", handleKeyGuard, true);
    document.addEventListener("contextmenu", handleContextMenu, true);
    document.addEventListener("dragstart", handleDragStart, true);
    document.addEventListener("copy", handleCopyOrCut, true);
    document.addEventListener("cut", handleCopyOrCut, true);
    window.addEventListener("beforeprint", handleBeforePrint);

    return () => {
      document.documentElement.classList.remove("content-protected");
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("keydown", handleKeyGuard, true);
      window.removeEventListener("keyup", handleKeyGuard, true);
      document.removeEventListener("contextmenu", handleContextMenu, true);
      document.removeEventListener("dragstart", handleDragStart, true);
      document.removeEventListener("copy", handleCopyOrCut, true);
      document.removeEventListener("cut", handleCopyOrCut, true);
      window.removeEventListener("beforeprint", handleBeforePrint);
      if (captureTimerRef.current !== null) {
        window.clearTimeout(captureTimerRef.current);
      }
      if (blurCheckFrameRef.current !== null) {
        window.cancelAnimationFrame(blurCheckFrameRef.current);
      }
    };
  }, [isAdminRoute, triggerTemporaryShield]);

  if (isAdminRoute || !shieldReason) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Protected Content Shield"
      onClick={() => setShieldReason(null)}
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/95 px-6 backdrop-blur-2xl select-none"
    >
      <div className="max-w-md rounded-2xl border border-blue-400/30 bg-[#070b14]/95 p-8 text-center shadow-2xl shadow-blue-500/15">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-blue-400/40 bg-blue-500/10 text-blue-400">
          <svg
            className="h-7 w-7"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>

        <h2 className="mt-5 text-xl font-semibold tracking-tight text-white">
          Protected Portfolio View
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-gray-400">
          Screenshots, screen recording, printing, and unauthorized content copying are restricted on this portfolio.
        </p>

        <p className="mt-5 text-xs font-mono uppercase tracking-wider text-blue-400">
          Click anywhere or return focus to resume
        </p>
      </div>
    </div>
  );
}
