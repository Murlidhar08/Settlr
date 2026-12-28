"use client";

import { Button } from "@/components/ui/button";
import { APP } from "@/lib/config/repo";
import { Download, ExternalLink, Info, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface RelatedApplication {
  id?: string;
  platform: string;
  url?: string;
}

type NavigatorWithPwaApis = Navigator & {
  standalone?: boolean;
  install?: (installUrl?: string, manifestId?: string) => Promise<unknown>;
  getInstalledRelatedApps?: () => Promise<RelatedApplication[]>;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      install: React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          manifest?: string;
          manifestid?: string;
        },
        HTMLElement
      >;
    }
  }
}

const STANDALONE_MEDIA_QUERIES = [
  "(display-mode: standalone)",
  "(display-mode: window-controls-overlay)",
  "(display-mode: minimal-ui)",
  "(display-mode: fullscreen)",
];

function checkIsRunningInPwa(): boolean {
  if (typeof window === "undefined") return false;

  const nav = window.navigator as NavigatorWithPwaApis;
  if (nav.standalone === true) return true;
  if (document.referrer.startsWith("android-app://")) return true;

  return STANDALONE_MEDIA_QUERIES.some(
    (query) => window.matchMedia(query).matches
  );
}

function getManualInstallHint(): string {
  if (typeof window === "undefined") {
    return "Use your browser menu to install or add this app to your home screen.";
  }

  const ua = window.navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !("MSStream" in window);

  if (isIOS) {
    return 'Tap the Share button in Safari, then choose "Add to Home Screen".';
  }

  return "Open your browser menu (or address bar install icon) and select \"Install app\" or \"Add to Home Screen\".";
}

export function PwaInstaller() {
  const [mounted, setMounted] = useState(false);
  const [isPwaMode, setIsPwaMode] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [manualHint, setManualHint] = useState<string | null>(null);

  const installRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);

    const updatePwaMode = () => {
      setIsPwaMode(checkIsRunningInPwa());
    };

    updatePwaMode();

    const mediaQueryLists = STANDALONE_MEDIA_QUERIES.map((q) =>
      window.matchMedia(q)
    );
    mediaQueryLists.forEach((mql) =>
      mql.addEventListener("change", updatePwaMode)
    );

    const checkInstalledApps = async () => {
      const nav = window.navigator as NavigatorWithPwaApis;
      if (typeof nav.getInstalledRelatedApps !== "function") return;

      try {
        const apps = await nav.getInstalledRelatedApps();
        if (Array.isArray(apps) && apps.length > 0) {
          setIsInstalled(true);
        }
      } catch {
        // Ignore if browser blocks or doesn't support related apps lookup
      }
    };

    checkInstalledApps();

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setIsInstalled(false);
      setManualHint(null);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setManualHint(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      mediaQueryLists.forEach((mql) =>
        mql.removeEventListener("change", updatePwaMode)
      );
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // Listen for native <install> element outcome events when supported
  useEffect(() => {
    const el = installRef.current;
    if (!el) return;

    const handlePromptAction = () => {
      setIsInstalled(true);
      setManualHint(null);
    };

    const handleInstallResult = (event: Event) => {
      const outcome = (event as Event & { outcome?: string }).outcome;
      if (outcome === "success" || outcome === "accepted") {
        setIsInstalled(true);
        setManualHint(null);
      }
    };

    el.addEventListener("promptaction", handlePromptAction);
    el.addEventListener("installresult", handleInstallResult);

    return () => {
      el.removeEventListener("promptaction", handlePromptAction);
      el.removeEventListener("installresult", handleInstallResult);
    };
  }, [mounted, isPwaMode, isInstalled]);

  // Hide completely before hydration or when accessed from inside an installed PWA
  if (!mounted || isPwaMode) {
    return null;
  }

  const handleFallbackInstall = async () => {
    setManualHint(null);
    const nav = window.navigator as NavigatorWithPwaApis;

    // 1. Legacy beforeinstallprompt fallback (Chromium browsers without <install>)
    if (deferredPrompt) {
      setIsInstalling(true);
      try {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === "accepted") {
          setIsInstalled(true);
        }
        setDeferredPrompt(null);
      } catch {
        setManualHint(getManualInstallHint());
      } finally {
        setIsInstalling(false);
      }
      return;
    }

    // 2. Imperative Web Install API fallback
    if (typeof nav.install === "function") {
      setIsInstalling(true);
      try {
        await nav.install();
        setIsInstalled(true);
      } catch {
        setManualHint(getManualInstallHint());
      } finally {
        setIsInstalling(false);
      }
      return;
    }

    // 3. Manual instructions when browser does not expose programmatic install
    setManualHint(getManualInstallHint());
  };

  const handleOpenApp = () => {
    const appUrl = new URL("/dashboard", window.location.origin).toString();
    window.open(appUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
            <Smartphone className="size-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold tracking-tight text-foreground truncate">
              {isInstalled ? `${APP.NAME} is installed` : `Install ${APP.NAME}`}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isInstalled
                ? "Open the installed app directly from your device."
                : "Install this app on your device for quick access and a native app experience."}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {isInstalled ? (
            <Button
              type="button"
              size="sm"
              onClick={handleOpenApp}
              className="h-9 px-4 rounded-xl text-xs font-semibold gap-2 cursor-pointer"
            >
              <ExternalLink className="size-3.5" />
              Open App
            </Button>
          ) : (
            /* Declarative HTML <install> element with progressive fallback button inside */
            <install
              ref={installRef}
              manifest="/manifest.webmanifest"
              manifestid="/"
              className="inline-block"
            >
              <Button
                type="button"
                size="sm"
                onClick={handleFallbackInstall}
                disabled={isInstalling}
                className="h-9 px-4 rounded-xl text-xs font-semibold gap-2 cursor-pointer"
              >
                <Download className="size-3.5" />
                {isInstalling ? "Installing..." : "Install App"}
              </Button>
            </install>
          )}
        </div>
      </div>

      {manualHint && !isInstalled && (
        <div className="flex items-start gap-2 rounded-xl border border-border/50 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <Info className="size-3.5 text-primary shrink-0 mt-0.5" />
          <span>{manualHint}</span>
        </div>
      )}
    </div>
  );
}
