"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function scrollToHeaderInstant() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function isReloadNavigation(): boolean {
  try {
    const entries = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (entries.length > 0) {
      return entries[0].type === "reload";
    }
  } catch {
    // Ignore if PerformanceNavigationTiming is unavailable
  }
  return false;
}

/**
 * Prevents browsers from restoring scroll positions or sticking to a section hash
 * across page reloads so a refresh always lands cleanly at the top header.
 */
export default function ScrollToTopOnRefresh() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));

  useEffect(() => {
    if (isAdminRoute) return;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const reloaded = isReloadNavigation();
    if (window.location.hash && (reloaded || pathname === "/")) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }

    scrollToHeaderInstant();

    const frameId = window.requestAnimationFrame(() => {
      scrollToHeaderInstant();
    });

    const handleLoad = () => {
      scrollToHeaderInstant();
    };

    const handlePageShow = () => {
      if (window.location.hash) {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
      }
      scrollToHeaderInstant();
    };

    window.addEventListener("load", handleLoad);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("load", handleLoad);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [isAdminRoute, pathname]);

  return null;
}
