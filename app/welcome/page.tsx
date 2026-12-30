import { BuildVersion } from "@/components/auth/build-version";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { getServerSession } from "@/lib/auth/auth";
import { APP } from "@/lib/config/repo";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LayoutDashboard,
  Layers,
  LogIn,
  ShieldCheck,
  Smartphone,
  Users,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function WelcomePage() {
  const session = await getServerSession();
  const appName = APP.NAME;
  const appDescription = APP.DESCRIPTION;

  const features = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-primary" />,
      title: "Enterprise Authentication",
      description:
        "Comprehensive auth suite powered by Better Auth, supporting email/password, social OAuth (Google, Discord, Facebook), and multi-session management.",
    },
    {
      icon: <KeyRound className="w-6 h-6 text-primary" />,
      title: "Passkeys & 2FA Security",
      description:
        "FIDO2/WebAuthn biometric passkeys, TOTP authenticator apps, and email OTP verification for uncompromising account safety.",
    },
    {
      icon: <Users className="w-6 h-6 text-primary" />,
      title: "Role-Based Access Control",
      description:
        "Granular RBAC with admin capabilities, permission guards, user lifecycle management, and secure account impersonation.",
    },
    {
      icon: <Zap className="w-6 h-6 text-primary" />,
      title: "Modern Tech Stack",
      description:
        "Built with Next.js 16 (App Router), React 19, Prisma 7 ORM with PostgreSQL, and TanStack React Query v5 for lightning-fast queries.",
    },
    {
      icon: <Smartphone className="w-6 h-6 text-primary" />,
      title: "Native-Feeling PWA",
      description:
        "Installable Progressive Web App with optimized touch gestures, anti-pinch-zoom native feel, offline caching, and responsive bottom tabs.",
    },
    {
      icon: <Layers className="w-6 h-6 text-primary" />,
      title: "Hardened Security & Design",
      description:
        "Cloudflare Turnstile bot defense, CSRF origin verification, OWASP security headers, Tailwind CSS 4, and dynamic light/dark theming.",
    },
  ];

  const highlights = [
    "Next.js 16 (App Router)",
    "React 19",
    "Prisma 7 & PostgreSQL",
    "Better Auth + Passkeys",
    "TanStack Query v5",
    "Tailwind CSS 4",
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/95">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-9 shrink-0 flex items-center justify-center rounded-lg bg-primary/10 border border-primary/20 p-1.5">
              <Image
                src="/images/logo/light_logo.png"
                alt="Logo"
                width={24}
                height={24}
                className="dark:hidden object-contain aspect-square"
              />
              <Image
                src="/images/logo/dark_logo.png"
                alt="Logo"
                width={24}
                height={24}
                className="hidden dark:block object-contain aspect-square"
              />
            </div>
            <span className="font-semibold text-base tracking-tight">
              {appName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {session ? (
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "rounded-lg font-medium gap-1.5"
                )}
              >
                <LayoutDashboard className="size-4" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "rounded-lg font-medium gap-1.5"
                )}
              >
                <LogIn className="size-4" />
                <span>Sign in</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col gap-16">
        {/* Hero Section */}
        <section className="text-center flex flex-col items-center max-w-2xl mx-auto space-y-5 pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary border border-primary/20">
            <ShieldCheck className="size-3.5" />
            <span>Production template</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
            {appName}
          </h1>

          <p className="text-base text-muted-foreground leading-relaxed">
            {appDescription ||
              "Authentication, role-based access control, passkeys, and PWA support built on Next.js 16 and Prisma 7."}
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto pt-2">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ size: "lg" }),
                "w-full sm:w-auto rounded-lg px-6 h-11 text-sm font-medium gap-2 transition-colors duration-150"
              )}
            >
              <span>Sign in</span>
              <ArrowRight className="size-4" />
            </Link>

            {session ? (
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full sm:w-auto rounded-lg px-6 h-11 text-sm font-medium"
                )}
              >
                Open dashboard
              </Link>
            ) : (
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full sm:w-auto rounded-lg px-6 h-11 text-sm font-medium"
                )}
              >
                Create account
              </Link>
            )}
          </div>

          {/* Tech Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
            {highlights.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground border border-border/60"
              >
                <CheckCircle2 className="size-3 text-primary" />
                {tag}
              </span>
            ))}
          </div>
        </section>

        {/* Feature Grid */}
        <section className="space-y-8">
          <div className="text-center space-y-1.5">
            <h2 className="text-2xl font-semibold tracking-tight">
              Capabilities
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto">
              Core building blocks included out of the box.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-y border-border/70 divide-y md:divide-y-0 md:gap-px bg-border/60">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 bg-background flex flex-col gap-3 transition-colors duration-150 hover:bg-muted/30"
              >
                <div className="size-10 rounded-lg bg-primary/10 border border-primary/15 flex items-center justify-center shrink-0">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-base text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-xl p-8 sm:p-10 bg-primary/6 border border-primary/20 text-center flex flex-col items-center gap-3">
          <h3 className="text-2xl font-semibold tracking-tight">
            Ready to start?
          </h3>
          <p className="text-muted-foreground max-w-md text-sm">
            Sign in or create an account to continue.
          </p>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ size: "lg" }),
              "rounded-lg px-6 h-11 text-sm font-medium gap-2 mt-2"
            )}
          >
            <span>Open {appName}</span>
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            © {new Date().getFullYear()} {appName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-foreground transition-colors">
              Login
            </Link>
            <Link href="/signup" className="hover:text-foreground transition-colors">
              Sign Up
            </Link>
          </div>
        </div>
      </footer>

      <BuildVersion />
    </div>
  );
}
