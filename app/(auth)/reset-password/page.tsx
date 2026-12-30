"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { LoadingScreen } from "@/components/loading-screen";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { itemVariants } from "@/lib/animations";
import { authClient } from "@/lib/auth/auth-client";
import { AUTH_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { DEFAULT_CONFIG } from "@/lib/config/repo";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const copy = AUTH_PAGES_COPY.resetPassword;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [revokeSessions, setRevokeSessions] = useState(false);

  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      setError("Invalid or expired password reset token.");
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!token) {
      setError("Invalid or expired password reset token.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.resetPassword({
        newPassword: password,
        token: token,
      });

      if (result.error) {
        setError(result.error.message || "Failed to reset password.");
      } else {
        // Note: The server automatically revokes all active sessions for this specific user in DB (F1)
        setSuccessMsg("Password updated. Redirecting to sign in...");
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      }
    } catch (err) {
      setError("An unexpected error occurred. Try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCenterLayout
      labelsList={copy}
      footer={
        <p className="text-center text-muted-foreground text-sm">
          Need help?{" "}
          <a href={`mailto:${DEFAULT_CONFIG.SUPPORT_EMAIL}`} className="font-medium text-primary hover:underline">
            Contact support
          </a>
        </p>
      }
    >
      <div className="flex flex-col justify-center max-w-sm mx-auto w-full py-6 lg:py-0">
        <motion.div variants={itemVariants} className="mb-6 space-y-1">
          <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
            Reset password
          </h1>
          <p className="text-muted-foreground text-sm">
            Choose a new password for your account.
          </p>
        </motion.div>

        <motion.form variants={itemVariants} onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-4">
            {/* New Password */}
            <div className="space-y-1.5">
              <label htmlFor="reset-password" className="text-xs font-medium text-foreground/80">
                New password
              </label>
              <div className="relative group">
                <Input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="8+ characters"
                  className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={!token}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label htmlFor="reset-confirm" className="text-xs font-medium text-foreground/80">
                Confirm password
              </label>
              <div className="relative group">
                <Input
                  id="reset-confirm"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Repeat password"
                  className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={!token}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {showConfirm ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* End All Sessions Checkbox */}
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-muted/40 border border-border/70">
            <Checkbox
              id="revoke-sessions"
              checked={revokeSessions}
              onCheckedChange={(checked) => setRevokeSessions(Boolean(checked))}
              disabled={!token || loading}
              className="mt-0.5"
            />
            <div className="flex flex-col gap-0.5 select-none">
              <label
                htmlFor="revoke-sessions"
                className="text-sm font-medium text-foreground cursor-pointer"
              >
                End active sessions
              </label>
              <p className="text-xs text-muted-foreground">
                Sign out other devices after resetting your password.
              </p>
            </div>
          </div>

          {/* Status Messages */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="animate-mi-shake rounded-lg bg-destructive/10 border border-destructive/20 px-3.5 py-2.5 text-sm text-destructive flex items-center gap-2.5"
              >
                <ShieldAlert className="size-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2.5"
              >
                <ShieldCheck className="size-4 shrink-0" />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            type="submit"
            disabled={loading || !token}
            className="rounded-lg h-11 w-full text-sm font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                Resetting...
              </span>
            ) : "Reset password"}
          </Button>

          <div className="text-center">
            <Link
              href="/login"
              className="text-sm text-primary font-medium hover:underline"
            >
              Back to sign in
            </Link>
          </div>
        </motion.form>
      </div>
    </AuthCenterLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
