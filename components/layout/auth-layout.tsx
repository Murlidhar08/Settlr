"use client";

import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type ComponentType, type ReactNode, Suspense } from "react";

import { containerVariants, floatAnimate, floatTransition, itemVariants } from "@/lib/animations";
import { formatCopy } from "@/lib/config/auth-error-copy";
import { cn } from "@/lib/utils";
import { APP } from "@/lib/config/repo";

export type AuthLayoutColorTheme =
  | "primary"
  | "destructive"
  | "red"
  | "amber"
  | "yellow"
  | "emerald"
  | "green"
  | "rose"
  | "slate"
  | "gray"
  | "zinc"
  | "blue"
  | "indigo"
  | "purple";

export interface AuthHeroCopy {
  titleLine1?: string;
  titleLine2?: string;
  description?: string;
  title?: string;
  label?: string;
}

export interface AuthLayoutProps {
  children: ReactNode;
  /**
   * Page labels copy dictionary containing `.hero` or `.title`/`.description` or the hero object itself.
   */
  labelsList?: { hero?: AuthHeroCopy; footer?: ReactNode; title?: string; description?: string } | AuthHeroCopy | any;
  /**
   * Direct hero configuration (overrides labelsList.hero if provided).
   */
  hero?: AuthHeroCopy;
  /**
   * Direct title or label for right hero panel (shortcut for titleLine1).
   */
  title?: string;
  /**
   * Optional title line 2 on right hero panel (rendered with gradient accent).
   */
  titleLine2?: string;
  /**
   * Optional description text on right hero panel.
   */
  description?: string;
  /**
   * Custom icon in the floating hero card on the right side.
   * Can be a React node (e.g. `<ShieldAlert size={64} className="..." />`) or a Lucide icon component.
   * If omitted, defaults to the application logo.
   */
  icon?: ReactNode | ComponentType<{ size?: number; className?: string }>;
  /**
   * Optional color preset for background gradients and accents.
   * Supported presets: "primary", "red", "yellow", "amber", "green", "emerald", "rose", "slate", "blue", "purple".
   * Can also be a custom Tailwind background class string.
   */
  colorTheme?: AuthLayoutColorTheme | string;
  /**
   * Alias for colorTheme.
   */
  color?: AuthLayoutColorTheme | string;
  /**
   * Optional footer element or string rendered at the bottom of the left column.
   */
  footer?: ReactNode;
  /**
   * Optional class name for the outer container.
   */
  className?: string;
  /**
   * Optional class name to customize or extend the left side column.
   */
  leftClassName?: string;
  /**
   * Optional class name to customize or extend the right side column.
   */
  rightClassName?: string;
  /**
   * Optional class name for the inner content container wrapping children.
   */
  contentClassName?: string;
  /**
   * Optional target URL when clicking the logo. Defaults to "/".
   */
  homeUrl?: string;
}

const PRIMARY_TOP_GRADIENT =
  "bg-linear-to-b from-primary/15 via-primary/5 to-background dark:from-primary/20 dark:via-primary/6 dark:to-background";

const THEME_STYLES: Record<
  string,
  {
    leftBg: string;
    logoBg: string;
    logoBorderHover: string;
    rightBg: string;
  }
> = {
  primary: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-primary/10 border-primary/20",
    logoBorderHover: "group-hover:border-primary/40",
    rightBg: "bg-[oklch(0.541_0.281_293.009)] dark:bg-[oklch(0.49_0.26_293)]",
  },
  destructive: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-destructive/10 border-destructive/20",
    logoBorderHover: "group-hover:border-destructive/40",
    rightBg: "bg-destructive",
  },
  red: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-destructive/10 border-destructive/20",
    logoBorderHover: "group-hover:border-destructive/40",
    rightBg: "bg-destructive",
  },
  amber: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-amber-500/10 border-amber-500/20",
    logoBorderHover: "group-hover:border-amber-500/40",
    rightBg: "bg-amber-600",
  },
  yellow: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-amber-500/10 border-amber-500/20",
    logoBorderHover: "group-hover:border-amber-500/40",
    rightBg: "bg-amber-600",
  },
  emerald: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-emerald-500/10 border-emerald-500/20",
    logoBorderHover: "group-hover:border-emerald-500/40",
    rightBg: "bg-emerald-600",
  },
  green: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-emerald-500/10 border-emerald-500/20",
    logoBorderHover: "group-hover:border-emerald-500/40",
    rightBg: "bg-emerald-600",
  },
  rose: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-rose-500/10 border-rose-500/20",
    logoBorderHover: "group-hover:border-rose-500/40",
    rightBg: "bg-rose-600",
  },
  slate: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-slate-500/10 border-slate-500/20",
    logoBorderHover: "group-hover:border-slate-500/40",
    rightBg: "bg-slate-800",
  },
  gray: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-slate-500/10 border-slate-500/20",
    logoBorderHover: "group-hover:border-slate-500/40",
    rightBg: "bg-slate-800",
  },
  zinc: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-zinc-500/10 border-zinc-500/20",
    logoBorderHover: "group-hover:border-zinc-500/40",
    rightBg: "bg-zinc-800",
  },
  blue: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-blue-500/10 border-blue-500/20",
    logoBorderHover: "group-hover:border-blue-500/40",
    rightBg: "bg-blue-600",
  },
  indigo: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-indigo-500/10 border-indigo-500/20",
    logoBorderHover: "group-hover:border-indigo-500/40",
    rightBg: "bg-indigo-600",
  },
  purple: {
    leftBg: PRIMARY_TOP_GRADIENT,
    logoBg: "bg-purple-500/10 border-purple-500/20",
    logoBorderHover: "group-hover:border-purple-500/40",
    rightBg: "bg-purple-600",
  },
};

export function AuthCenterLayout({
  children,
  labelsList,
  hero,
  title,
  titleLine2,
  description,
  icon,
  colorTheme = "primary",
  color,
  footer,
  className,
  leftClassName,
  rightClassName,
  contentClassName,
  homeUrl = "/",
}: AuthLayoutProps) {
  const router = useRouter();

  // Resolve hero configuration with fallbacks across hero prop, labelsList.hero, direct props, and defaults
  const heroCandidate: AuthHeroCopy =
    hero ||
    (labelsList?.hero ? labelsList.hero : undefined) ||
    (labelsList && (labelsList.title || labelsList.description) ? labelsList : undefined) ||
    {};

  const resolvedLine1 =
    title ||
    heroCandidate.titleLine1 ||
    heroCandidate.title ||
    heroCandidate.label ||
    APP.NAME;

  const resolvedLine2 =
    titleLine2 ||
    heroCandidate.titleLine2 ||
    (title || heroCandidate.titleLine1 || heroCandidate.title ? "" : "Security");

  const resolvedDescription =
    description ||
    heroCandidate.description ||
    "Enterprise grade authentication and account security.";

  // Theme resolution: check if custom gradient class or known preset key
  const activeColorKey = (color || colorTheme || "primary").trim();
  const isCustomClass = activeColorKey.includes("bg-") || activeColorKey.includes("from-");

  const theme = isCustomClass
    ? {
      leftBg: PRIMARY_TOP_GRADIENT,
      logoBg: "bg-primary/10 border-primary/20",
      logoBorderHover: "group-hover:border-primary/40",
      rightBg: activeColorKey,
    }
    : THEME_STYLES[activeColorKey.toLowerCase()] || THEME_STYLES.primary;

  // Resolve footer: explicit prop, or labelsList.footer if string or React element
  const resolvedFooter =
    footer !== undefined
      ? footer
      : typeof labelsList?.footer === "string" || (labelsList?.footer && typeof labelsList.footer === "object" && "props" in labelsList.footer)
        ? labelsList.footer
        : null;

  // Render floating card icon
  const renderIcon = () => {
    if (icon) {
      if (typeof icon === "function") {
        const IconComponent = icon as ComponentType<{ size?: number; className?: string }>;
        return (
          <IconComponent
            size={56}
            className="text-white relative z-10 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 stroke-[1.5]"
          />
        );
      }
      return (
        <div className="text-white relative z-10 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 flex items-center justify-center">
          {icon}
        </div>
      );
    }

    return (
      <Image
        src="/images/logo/dark_logo.png"
        alt={APP.NAME}
        loading="eager"
        width={72}
        height={72}
        className="relative z-10 object-contain aspect-square transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
      />
    );
  };

  return (
    <Suspense
      fallback={
        <div className="min-h-dvh w-full flex items-center justify-center bg-background">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      }
    >
      <div
        className={cn(
          "h-dvh w-full flex flex-col lg:flex-row bg-background overflow-hidden relative",
          className
        )}
      >
        {/* LEFT SIDE: HEADER & CONTENT */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className={cn(
            "flex flex-col justify-between w-full lg:w-1/2 px-6 sm:px-10 lg:px-8 py-6 sm:py-8 relative z-10 h-full overflow-y-auto scroll-pb-24 scrollbar-none border-r border-border/60",
            theme.leftBg,
            leftClassName
          )}
        >
          {/* TOP LOGO + BRAND */}
          <motion.div
            variants={itemVariants}
            className="flex items-center gap-3 mb-8 sm:mb-10 group cursor-pointer shrink-0 w-fit"
            onClick={() => router.push(homeUrl as any)}
          >
            <div
              className={cn(
                "size-10 rounded-xl border flex items-center justify-center p-1.5 transition-colors duration-150",
                theme.logoBg,
                theme.logoBorderHover
              )}
            >
              <Image
                src="/images/logo/light_logo.png"
                alt={APP.NAME}
                loading="eager"
                width={28}
                height={28}
                className="dark:hidden object-contain aspect-square"
              />
              <Image
                src="/images/logo/dark_logo.png"
                alt={APP.NAME}
                loading="eager"
                width={28}
                height={28}
                className="hidden dark:block object-contain aspect-square"
              />
            </div>
            <span className="text-lg font-semibold tracking-tight text-foreground leading-none">
              {APP.NAME}
            </span>
          </motion.div>

          {/* PAGE CONTROLS / FORM CONTENT */}
          <div className={cn("flex-1 flex flex-col justify-center", contentClassName)}>
            {children}
          </div>

          {/* OPTIONAL FOOTER */}
          {resolvedFooter && (
            <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-border/60 shrink-0">
              {typeof resolvedFooter === "string" ? (
                <p className="text-center text-xs text-muted-foreground font-medium">
                  {resolvedFooter}
                </p>
              ) : (
                resolvedFooter
              )}
            </motion.div>
          )}
        </motion.div>

        {/* RIGHT SIDE: HERO PANEL */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "hidden lg:flex flex-1 p-12 items-center justify-center relative overflow-hidden transition-colors duration-300",
            theme.rightBg,
            rightClassName
          )}
        >
          {/* Subtle Dot Grid Pattern */}
          <div
            className="absolute inset-0 opacity-12 mask-[radial-gradient(ellipse_at_center,black,transparent)]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
              backgroundSize: "32px 32px",
            }}
          />

          <div className="relative z-10 w-full max-w-lg text-center text-white space-y-8">
            {/* Floating Icon Card */}
            <motion.div
              animate={floatAnimate}
              transition={floatTransition}
              className="size-28 bg-white/12 rounded-2xl flex items-center justify-center border border-white/25 mx-auto relative group"
            >
              {renderIcon()}
            </motion.div>

            {/* Hero Typography */}
            <div className="space-y-4">
              <motion.h2
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.12, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="text-4xl xl:text-5xl font-semibold tracking-tight leading-tight"
              >
                {resolvedLine1}
                {resolvedLine2 ? (
                  <>
                    <br />
                    <span className="text-white/80">
                      {resolvedLine2}
                    </span>
                  </>
                ) : null}
              </motion.h2>

              {resolvedDescription ? (
                <motion.p
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="text-white/80 text-base font-normal max-w-md mx-auto leading-relaxed"
                >
                  {formatCopy(resolvedDescription)}
                </motion.p>
              ) : null}
            </div>
          </div>
        </motion.div>
      </div>
    </Suspense>
  );
}

export { AuthCenterLayout as AuthLayout };
export default AuthCenterLayout;
