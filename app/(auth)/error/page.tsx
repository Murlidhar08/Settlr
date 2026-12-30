"use client";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { LoadingScreen } from "@/components/loading-screen";
import { buttonVariants } from "@/components/ui/button";
import { itemVariants } from "@/lib/animations";
import { AUTH_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { APP } from "@/lib/config/repo";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { AlertCircle, ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ErrorContent() {
  const searchParams = useSearchParams();
  const copy = AUTH_PAGES_COPY.error;
  const title = searchParams.get("title") || "Error";
  const description = searchParams.get("description") || "Something went wrong.";

  return (
    <AuthCenterLayout
      labelsList={copy}
      colorTheme="rose"
      footer={
        <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-center sm:text-left">
          <p className="text-xs text-muted-foreground">Account error</p>
          <p className="text-muted-foreground text-xs">
            &copy; {new Date().getFullYear()} {APP.NAME}
          </p>
        </div>
      }
    >
      <div className="flex flex-col justify-center max-w-md mx-auto w-full py-4 lg:py-0 space-y-6">
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="size-14 rounded-xl bg-rose-500/12 border border-rose-500/20 flex items-center justify-center">
            <AlertCircle className="size-7 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
              {title}
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              An unexpected error occurred.
            </p>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-6">
          <div className="border-y border-border/70 py-4 space-y-1.5">
            <h3 className="text-xs font-medium text-muted-foreground">
              Details
            </h3>
            <p className="text-foreground text-sm leading-relaxed">
              {description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-sm gap-2 transition-colors duration-150 active:scale-[0.98]"
              )}
            >
              <Home className="size-4" />
              Return home
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-lg font-medium text-sm gap-2 transition-colors duration-150 active:scale-[0.98] group"
              )}
            >
              <ArrowLeft className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
              Back to sign in
            </Link>
          </div>
        </motion.div>
      </div>
    </AuthCenterLayout>
  );
}

export default function ErrorPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ErrorContent />
    </Suspense>
  );
}
