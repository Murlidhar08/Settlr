"use client";

import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Copy,
  FileText,
  Printer,
  Search,
  Shield,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "@/lib/utils/toast";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { APP, DEFAULT_CONFIG } from "@/lib/config/repo";
import { cn } from "@/lib/utils";

export interface LegalSection {
  id: string;
  title: string;
  icon?: ReactNode;
  content: ReactNode;
}

export interface LegalPageLayoutProps {
  type: "privacy" | "terms";
  title: string;
  subtitle: string;
  badge: string;
  lastUpdated: string;
  effectiveDate: string;
  sections: LegalSection[];
  children?: ReactNode;
}

export function LegalPageLayout({
  type,
  title,
  subtitle,
  badge,
  lastUpdated,
  effectiveDate,
  sections,
  children,
}: LegalPageLayoutProps) {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<string>(sections[0]?.id || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedSectionId, setCopiedSectionId] = useState<string | null>(null);

  // Scrollspy: track visible section during scrolling
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          setActiveSection(visible.target.id);
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  // Copy anchor link
  const handleCopyLink = (sectionId: string) => {
    const url = `${window.location.origin}${pathname}#${sectionId}`;
    navigator.clipboard.writeText(url);
    setCopiedSectionId(sectionId);
    toast.success("Section link copied to clipboard");
    setTimeout(() => setCopiedSectionId(null), 2000);
  };

  // Filter sections by search query
  const filteredSections = sections.filter((section) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      section.title.toLowerCase().includes(query) ||
      section.id.toLowerCase().includes(query)
    );
  });

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20 selection:text-primary">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-linear-to-b from-primary/15 via-primary/5 to-transparent dark:from-primary/20 dark:via-primary/6"
      />

      {/* 1. TOP STICKY NAVIGATION BAR */}
      <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="size-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center p-1.5 transition-colors duration-150 group-hover:border-primary/40">
                <Image
                  src="/images/logo/maskable_icon_x192.png"
                  alt={APP.NAME}
                  width={24}
                  height={24}
                  className="object-contain aspect-square"
                />
              </div>
              <span className="font-semibold text-base tracking-tight text-foreground">
                {APP.NAME}
              </span>
            </Link>

            {/* Document Switcher Pill */}
            <nav className="hidden sm:flex items-center p-1 rounded-lg bg-muted border border-border/60 text-xs font-medium">
              <Link
                href={"/privacy-policy" as any}
                className={`px-3 py-1.5 rounded-md transition-colors duration-150 ${type === "privacy"
                  ? "bg-card dark:bg-background text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                Privacy policy
              </Link>
              <Link
                href={"/terms-and-services" as any}
                className={`px-3 py-1.5 rounded-md transition-colors duration-150 ${type === "terms"
                  ? "bg-card dark:bg-background text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                Terms of service
              </Link>
            </nav>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="hidden md:inline-flex rounded-lg text-xs font-medium gap-1.5"
            >
              <Printer className="size-3.5" />
              Print
            </Button>

            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "rounded-lg text-xs font-medium gap-1.5 text-muted-foreground hover:text-foreground"
              )}
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* 2. HERO HEADER BANNER */}
      <section className="relative z-10 border-b border-border/70 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium border border-primary/20">
                <Shield className="size-3.5" />
                {badge}
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* Metadata Badges */}
            <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 text-xs text-muted-foreground shrink-0">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-background border border-border/70">
                <Clock className="size-3.5 text-primary" />
                <span>Updated <strong className="font-medium text-foreground">{lastUpdated}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-background border border-border/70">
                <FileText className="size-3.5 text-primary" />
                <span>Effective <strong className="font-medium text-foreground">{effectiveDate}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div className="mt-6 max-w-md relative">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search sections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 rounded-lg bg-background border-border/80 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 3. MAIN CONTENT: 2-COLUMN LAYOUT */}
      <div className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* LEFT COLUMN: Sticky Table of Contents (Desktop) */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 space-y-6">
              <div>
                <h3 className="text-xs font-medium text-muted-foreground mb-3 px-3">
                  Contents
                </h3>
                <nav className="space-y-0.5 text-sm">
                  {sections.map((section, idx) => {
                    const isActive = activeSection === section.id;
                    return (
                      <a
                        key={section.id}
                        href={`#${section.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          const el = document.getElementById(section.id);
                          if (el) {
                            el.scrollIntoView({ behavior: "smooth" });
                            setActiveSection(section.id);
                          }
                        }}
                        className={`group flex items-center justify-between px-3 py-2 rounded-lg transition-colors duration-150 ${isActive
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                          }`}
                      >
                        <span className="truncate pr-2">
                          <span className="text-xs font-mono mr-1.5 opacity-60 tabular-nums">
                            {idx + 1}.
                          </span>
                          {section.title}
                        </span>
                        <ChevronRight
                          className={`size-3.5 shrink-0 transition-transform duration-150 ${isActive
                            ? "text-primary opacity-100"
                            : "opacity-0 group-hover:opacity-60"
                            }`}
                        />
                      </a>
                    );
                  })}
                </nav>
              </div>

              {/* Security commitment note */}
              <div className="pt-4 border-t border-border/70 px-3 space-y-1.5">
                <div className="flex items-center gap-2 text-primary font-medium text-xs">
                  <Shield className="size-3.5" />
                  Security
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {APP.NAME} enforces multi-factor authentication, passkeys, and strict OWASP defaults.
                </p>
              </div>
            </div>
          </aside>

          {/* RIGHT COLUMN: Legal Clauses & Sections */}
          <main className="lg:col-span-9 divide-y divide-border/70">
            {children}

            {filteredSections.map((section, idx) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 py-8 first:pt-0 group space-y-4"
              >
                {/* Section Header */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex items-center justify-center size-7 rounded-md bg-primary/10 text-primary font-medium text-xs font-mono tabular-nums shrink-0">
                      {idx + 1}
                    </span>
                    <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground truncate">
                      {section.title}
                    </h2>
                  </div>

                  <button
                    onClick={() => handleCopyLink(section.id)}
                    title="Copy section link"
                    className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150 shrink-0 cursor-pointer"
                  >
                    {copiedSectionId === section.id ? (
                      <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </button>
                </div>

                {/* Section Body */}
                <div className="text-muted-foreground leading-relaxed space-y-3 text-sm sm:text-base font-normal">
                  {section.content}
                </div>
              </section>
            ))}

            {filteredSections.length === 0 && (
              <div className="text-center py-16 px-4">
                <Search className="size-8 text-muted-foreground/60 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-foreground">No matching sections</h3>
                <p className="text-muted-foreground text-sm mt-1">
                  Try another search term or clear the filter.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchQuery("")}
                  className="mt-4 rounded-lg"
                >
                  Clear search
                </Button>
              </div>
            )}

            {/* Support / Legal Inquiry CTA */}
            <div className="pt-8 space-y-2">
              <div className="p-5 rounded-xl bg-primary/6 border border-primary/20 space-y-2">
                <h3 className="text-base font-semibold text-foreground">
                  Questions?
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Reach out about our {title.toLowerCase()} or privacy requests.
                </p>
                <div className="pt-1">
                  <a
                    href={`mailto:${DEFAULT_CONFIG.SUPPORT_EMAIL}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    Contact support &rarr;
                  </a>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* 4. FOOTER */}
      <footer className="border-t border-border/40 bg-card/40 py-8 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} {APP.NAME}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href={"/privacy-policy" as any} className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <span>&bull;</span>
            <Link href={"/terms-and-services" as any} className="hover:text-foreground transition-colors">
              Terms &amp; Services
            </Link>
            <span>&bull;</span>
            <Link href="/login" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
export default LegalPageLayout;
