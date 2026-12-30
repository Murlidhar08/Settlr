"use client";

import type { MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { runThemeTransition } from "@/lib/utils/theme-transition";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        className="rounded-full size-10"
      >
        <div className="size-4" />
      </Button>
    );
  }

  const isLight = resolvedTheme === "light";

  const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const nextTheme = isLight ? "dark" : "light";
    runThemeTransition(
      event,
      () => {
        setTheme(nextTheme);
      },
      nextTheme
    );
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      className="rounded-full size-10 relative overflow-hidden bg-muted/50 hover:bg-muted transition-colors duration-150 active:scale-[0.97] cursor-pointer"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={resolvedTheme}
          initial={{ y: -10, opacity: 0, rotate: -45 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: 10, opacity: 0, rotate: 45 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-center"
        >
          {isLight ? (
            <Sun className="size-4" strokeWidth={1.75} />
          ) : (
            <Moon className="size-4" strokeWidth={1.75} />
          )}
        </motion.div>
      </AnimatePresence>
    </Button>
  );
}