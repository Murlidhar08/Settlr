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
  const pathname = headersList.get('x-pathname') || "";

  // Check if setup is needed
  if (pathname !== "/setup" && await isSetupRequired()) {
    redirect("/setup" as any);
  }

  // If setup is NOT needed and user is trying to access /setup, redirect to login
  if (pathname === "/setup" && !await isSetupRequired()) {
    redirect("/login" as any);
  }

  return (
    <TurnstileProvider siteKey={envServer.TURNSTILE_SITE_KEY}>
      <div className="min-h-dvh bg-background text-foreground transition-colors duration-300">
        <div className="absolute top-4 right-4 z-50">
          <ThemeToggle />
        </div>

        <main className="w-full h-dvh overflow-hidden">
          {children}
        </main>

        <BuildVersion />
      </div>
    </TurnstileProvider>
  );
}
