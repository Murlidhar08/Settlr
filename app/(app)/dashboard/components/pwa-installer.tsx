"use client";

import { Button } from "@/components/ui/button";
import { APP } from "@/lib/config/repo";
import { Download, ExternalLink, Info, Smartphone } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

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

type InstallState = "checking" | "not_installed" | "installed";

const PWA_INSTALLED_STORAGE_KEY = "pwa_app_installed";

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

function readStoredInstalledFlag(): boolean {
  try {
    return window.localStorage.getItem(PWA_INSTALLED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function writeStoredInstalledFlag(installed: boolean) {
  try {
    if (installed) {
      window.localStorage.setItem(PWA_INSTALLED_STORAGE_KEY, "true");
    } else {
      window.localStorage.removeItem(PWA_INSTALLED_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors (private browsing / restricted contexts)
  }
}

async function queryRelatedAppsInstalled(): Promise<boolean | null> {
  if (typeof window === "undefined") return null;

  const nav = window.navigator as NavigatorWithPwaApis;
  if (typeof nav.getInstalledRelatedApps !== "function") return null;

  try {
    const apps = await nav.getInstalledRelatedApps();
    if (!Array.isArray(apps)) return null;
    return apps.length > 0;
  } catch {
    return null;
  }
}

function getManualInstallHint(): string {
  if (typeof window === "undefined") {
    return "Use your browser menu to install or add this app to your home screen";
  }

  const ua = window.navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !("MSStream" in window);

  if (isIOS) {
    return 'Tap the Share button in Safari, then choose "Add to Home Screen"';
  }

  return 'Open your browser menu (or address bar install icon) and select "Install app" or "Add to Home Screen"';
}

export function PwaInstaller() {
  const [isPwaMode, setIsPwaMode] = useState(false);
  const [installState, setInstallState] = useState<InstallState>("checking");
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [manualHint, setManualHint] = useState<string | null>(null);

  const installRef = useRef<HTMLElement | null>(null);
  const hasBeforeInstallPromptRef = useRef(false);
  const justInstalledRef = useRef(false);
  const relatedAppsMatchedRef = useRef(false);

  const markInstalled = useCallback(() => {
    writeStoredInstalledFlag(true);
    setDeferredPrompt(null);
    setManualHint(null);
    setInstallState("installed");
  }, []);

  const refreshInstallState = useCallback(async () => {
    if (checkIsRunningInPwa()) {
      writeStoredInstalledFlag(true);
      setIsPwaMode(true);
      setInstallState("installed");
      return;
    }

    setIsPwaMode(false);

    const relatedInstalled = await queryRelatedAppsInstalled();

    if (relatedInstalled === true) {
      relatedAppsMatchedRef.current = true;
      justInstalledRef.current = false;
      markInstalled();
      return;
    }

    if (justInstalledRef.current) {
      markInstalled();
      return;
    }

    // If related apps matched earlier in this session and now reports none, the app was uninstalled.
    if (relatedInstalled === false && relatedAppsMatchedRef.current) {
      relatedAppsMatchedRef.current = false;
      writeStoredInstalledFlag(false);
      setInstallState("not_installed");
      return;
    }

    // If Chromium explicitly reports the app is installable and related apps did not find it, show Install.
    if (hasBeforeInstallPromptRef.current) {
      writeStoredInstalledFlag(false);
      setInstallState("not_installed");
      return;
    }

    // Fallback for browsers where getInstalledRelatedApps is unavailable or returns empty on desktop HTTP/installs.
    setInstallState(readStoredInstalledFlag() ? "installed" : "not_installed");
  }, [markInstalled]);

  useEffect(() => {
    void refreshInstallState();

    const mediaQueryLists = STANDALONE_MEDIA_QUERIES.map((q) =>
      window.matchMedia(q)
    );
    const handleDisplayModeChange = () => {
      void refreshInstallState();
    };
    mediaQueryLists.forEach((mql) =>
      mql.addEventListener("change", handleDisplayModeChange)
    );

    const handleBeforeInstallPrompt = async (event: Event) => {
      event.preventDefault();
      hasBeforeInstallPromptRef.current = true;
      setDeferredPrompt(event as BeforeInstallPromptEvent);

      // Verify with the browser before flipping an already-installed state back to not installed.
      const relatedInstalled = await queryRelatedAppsInstalled();
      if (relatedInstalled === true) {
        relatedAppsMatchedRef.current = true;
        markInstalled();
        return;
      }

      if (!justInstalledRef.current) {
        writeStoredInstalledFlag(false);
        setManualHint(null);
        setInstallState("not_installed");
      }
    };

    const handleAppInstalled = () => {
      justInstalledRef.current = true;
      hasBeforeInstallPromptRef.current = false;
      markInstalled();
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void refreshInstallState();
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      mediaQueryLists.forEach((mql) =>
        mql.removeEventListener("change", handleDisplayModeChange)
      );
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [markInstalled, refreshInstallState]);

  // Listen for declarative <install> element outcome events when supported
  useEffect(() => {
    const el = installRef.current;
    if (!el) return;

    const handlePromptAction = () => {
      justInstalledRef.current = true;
      hasBeforeInstallPromptRef.current = false;
      markInstalled();
    };

    const handleInstallResult = (event: Event) => {
      const outcome = (event as Event & { outcome?: string }).outcome;
      if (outcome === "success" || outcome === "accepted") {
        justInstalledRef.current = true;
        hasBeforeInstallPromptRef.current = false;
        markInstalled();
      }
    };

    el.addEventListener("promptaction", handlePromptAction);
    el.addEventListener("installresult", handleInstallResult);

    return () => {
      el.removeEventListener("promptaction", handlePromptAction);
      el.removeEventListener("installresult", handleInstallResult);
    };
  }, [installState, isPwaMode, markInstalled]);

  // Hide while checking (prevents Install -> Open flicker) or when running inside the installed PWA
  if (isPwaMode || installState === "checking") {
    return null;
  }

  const isInstalled = installState === "installed";

  const handleFallbackInstall = async () => {
    setManualHint(null);
    const nav = window.navigator as NavigatorWithPwaApis;

    // 1. Standard Chromium beforeinstallprompt flow
    if (deferredPrompt) {
      setIsInstalling(true);
      try {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === "accepted") {
          justInstalledRef.current = true;
          hasBeforeInstallPromptRef.current = false;
          markInstalled();
        } else {
          setDeferredPrompt(null);
        }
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
        justInstalledRef.current = true;
        hasBeforeInstallPromptRef.current = false;
        markInstalled();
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
    <section
      aria-label={isInstalled ? `Open ${APP.NAME}` : `Install ${APP.NAME}`}
      className="rounded-xl border border-border/70 bg-card p-4 space-y-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-9 rounded-lg border border-border/70 bg-muted/40 text-muted-foreground flex items-center justify-center shrink-0">
            <Smartphone className="size-4" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h2 className="text-sm font-medium text-foreground truncate">
              {isInstalled ? `${APP.NAME} is installed` : `Install ${APP.NAME}`}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isInstalled
                ? "Open the installed app from your device"
                : "Add this app to your device for quick access"}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {isInstalled ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenApp}
              className="h-9 px-4 rounded-lg text-sm font-medium gap-2 transition-colors duration-150 cursor-pointer"
            >
              <ExternalLink className="size-4" strokeWidth={1.5} aria-hidden="true" />
              Open app
            </Button>
          ) : (
            <install
              ref={installRef}
              manifest="/manifest.webmanifest"
              manifestid="/"
              className="inline-block"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleFallbackInstall}
                disabled={isInstalling}
                className="h-9 px-4 rounded-lg text-sm font-medium gap-2 transition-colors duration-150 cursor-pointer"
              >
                <Download className="size-4" strokeWidth={1.5} aria-hidden="true" />
                {isInstalling ? "Installing..." : "Install app"}
              </Button>
            </install>
          )}
        </div>
      </div>

      {manualHint && !isInstalled && (
        <div className="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
          <Info
            className="size-4 text-muted-foreground shrink-0 mt-0.5"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{manualHint}</span>
        </div>
      )}
    </section>
  );
}
