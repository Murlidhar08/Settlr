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
        {/* Global Theme Switcher */}
        <div className="absolute top-4 right-4 z-50 rounded-full bg-background/95 border border-border/70 shadow-xs">
          <ThemeToggle />
        </div>

        {/* Route Content */}
        <main className="w-full h-dvh overflow-hidden">
          {children}
        </main>

        {/* Build Version Badge */}
        <BuildVersion />
      </div>
    </TurnstileProvider>
  );
}
