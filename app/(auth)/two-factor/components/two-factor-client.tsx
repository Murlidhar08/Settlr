"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { itemVariants } from "@/lib/animations";
import { AUTH_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { DEFAULT_CONFIG } from "@/lib/config/repo";
import { BackupCodeTab } from "./backup-code-tab";
import { TotpForm } from "./totp-form";

export default function TwoFactorClient({ callbackUrl }: { callbackUrl?: string }) {
  const [showBackup, setShowBackup] = useState(false);

  return (
    <AuthCenterLayout
      labelsList={AUTH_PAGES_COPY.twoFactor}
      footer={
        <div className="text-center">
          <p className="text-muted-foreground text-sm font-medium">
            Need help?{" "}
            <a href={`mailto:${DEFAULT_CONFIG.SUPPORT_EMAIL}`} className="font-bold text-primary hover:text-primary/80 transition-colors">
              Contact Support
            </a>
          </p>
        </div>
      }
    >
      {/* CENTER FORM AREA */}
      <div className="flex flex-col justify-center max-w-sm mx-auto w-full py-6 lg:py-0">
        <motion.div variants={itemVariants} className="mb-6">
          <h2 className="text-2xl font-semibold tracking-tight mb-1.5">
            {showBackup ? "Backup code" : "Two-factor check"}
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {showBackup
              ? "Enter one of your recovery codes to sign in."
              : "Enter the verification code from your authenticator app."}
          </p>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="border-t border-border/70 pt-6 overflow-hidden"
        >
          <AnimatePresence mode="wait">
            {!showBackup ? (
              <motion.div
                key="totp"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <TotpForm callbackUrl={callbackUrl} />

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border/70" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <button
                      onClick={() => setShowBackup(true)}
                      className="bg-background px-3 py-1 rounded-md text-muted-foreground font-medium border border-border/70 hover:bg-muted hover:text-foreground transition-colors duration-150 cursor-pointer"
                    >
                      Use backup code
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="backup"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <BackupCodeTab callbackUrl={callbackUrl} />

                <div className="text-center">
                  <button
                    onClick={() => setShowBackup(false)}
                    className="text-sm text-primary font-medium hover:underline cursor-pointer"
                  >
                    Use authenticator code
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </AuthCenterLayout>
  );
}
