"use client";

import type { MouseEvent } from "react";
import { flushSync } from "react-dom";

export type ResolvedThemeMode = "light" | "dark";

export function resolveNextThemeMode(
  mode: "light" | "dark" | "system" | "AUTO" | "LIGHT" | "DARK"
): ResolvedThemeMode {
  const normalized = mode.toLowerCase();
  if (normalized === "dark") return "dark";
  if (normalized === "light") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyRootThemeClass(mode: ResolvedThemeMode) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(mode);
  root.style.colorScheme = mode;
}

function disableCssTransitions() {
  const style = document.createElement("style");
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{transition-property:none!important;}"
    )
  );
  document.head.appendChild(style);
  return () => {
    void window.getComputedStyle(document.body).opacity;
    style.remove();
  };
}

export function runThemeTransition(
  event: MouseEvent<HTMLElement>,
  applyTheme: () => void,
  nextResolvedTheme?: ResolvedThemeMode
) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = event.clientX > 0 ? event.clientX : rect.left + rect.width / 2;
  const y = event.clientY > 0 ? event.clientY : rect.top + rect.height / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const commitTheme = () => {
    if (nextResolvedTheme) {
      applyRootThemeClass(nextResolvedTheme);
    }
    flushSync(applyTheme);
  };

  if (
    typeof document.startViewTransition === "function" &&
    !prefersReducedMotion
  ) {
    let restoreTransitions: (() => void) | null = null;
    const transition = document.startViewTransition(() => {
      restoreTransitions = disableCssTransitions();
      commitTheme();
      void window.getComputedStyle(document.documentElement).color;
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 420,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Ignore interrupted transitions on rapid clicks
      })
      .finally(() => {
        restoreTransitions?.();
      });
    return;
  }

  if (!prefersReducedMotion) {
    document.documentElement.classList.add("theme-transitioning");
    window.setTimeout(() => {
      document.documentElement.classList.remove("theme-transitioning");
    }, 300);
  }
  commitTheme();
}
