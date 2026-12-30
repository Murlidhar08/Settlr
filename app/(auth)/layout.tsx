import { BuildVersion } from "@/components/auth/build-version";
import { TurnstileProvider } from "@/components/providers/turnstile-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { envServer } from "@/lib/env.server";
import { isSetupRequired } from "@/lib/setup";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const setupRequired = await isSetupRequired();

  // Enforce initial admin setup before any authentication route is accessible
  if (pathname !== "/setup" && setupRequired) {
    redirect("/setup" as any);
  }

  // Prevent revisiting setup once an administrator account already exists
  if (pathname === "/setup" && !setupRequired) {
    redirect("/login" as any);
  }

  return (
    <TurnstileProvider siteKey={envServer.TURNSTILE_SITE_KEY}>
      <div className="min-h-dvh bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-md focus:outline-none"
        >
          Skip to main content
        </a>
        {/* Global Theme Switcher */}
        <div className="absolute top-4 right-4 z-50 rounded-full bg-background/95 border border-border/70 shadow-xs">
          <ThemeToggle />
        </div>

        {/* Route Content */}
        <main id="main-content" tabIndex={-1} className="w-full h-dvh overflow-hidden outline-none">
          {children}
        </main>

        {/* Build Version Badge */}
        <BuildVersion />
      </div>
    </TurnstileProvider>
  );
}
