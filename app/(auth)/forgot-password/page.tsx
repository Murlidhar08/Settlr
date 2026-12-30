"use client";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { TurnstileWidget, type TurnstileInstance } from "@/components/auth/turnstile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { itemVariants } from "@/lib/animations";
import { authClient } from "@/lib/auth/auth-client";
import { AUTH_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { DEFAULT_CONFIG } from "@/lib/config/repo";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const copy = AUTH_PAGES_COPY.forgotPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      let fetchOptions: { headers?: Record<string, string> } = {};

      let token = captchaToken;
      if (!token && turnstileRef.current) {
        try {
          token = (await turnstileRef.current.getResponsePromise(4000)) || null;
        } catch {
          // Token retrieval timed out or unavailable
        }
      }

      if (token) {
        fetchOptions = {
          headers: { "x-captcha-response": token },
        };
      }

      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      }, fetchOptions);

      if (result.error) {
        turnstileRef.current?.reset();
        setCaptchaToken(null);
        setError(result.error.message || "Failed to send reset email");
      } else {
        setSuccess(true);
      }
    } catch (err) {
      turnstileRef.current?.reset();
      setCaptchaToken(null);
      setError("Something went wrong. Please try again.");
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
      {/* CENTER FORM AREA */}
      <div className="flex flex-col justify-center max-w-sm mx-auto w-full py-6 lg:py-0">
        <AnimatePresence mode="wait">
          {!success ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <motion.div variants={itemVariants} className="space-y-1">
                <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
                  Forgot password
                </h1>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Enter your email to receive a password reset link.
                </p>
              </motion.div>

              <motion.form variants={itemVariants} onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="forgot-email" className="text-xs font-medium text-foreground/80">
                    Email
                  </label>
                  <div className="relative group">
                    <Input
                      id="forgot-email"
                      type="email"
                      placeholder="name@company.com"
                      className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
                  </div>
                  <TurnstileWidget
                    ref={turnstileRef}
                    action="forgot_password"
                    onSuccess={(token) => setCaptchaToken(token)}
                    onExpire={() => setCaptchaToken(null)}
                    onError={() => setCaptchaToken(null)}
                  />
                </div>

                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="animate-mi-shake rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive border border-destructive/20 flex items-center gap-2.5"
                    >
                      <ShieldAlert className="size-4 shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button
                  type="submit"
                  className="rounded-lg h-11 w-full text-sm font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="size-4 animate-spin" />
                      Sending...
                    </span>
                  ) : "Send reset link"}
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
            </motion.div>
          ) : (
            /* SUCCESS STATE */
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6 text-center lg:text-left"
            >
              <div className="size-14 rounded-xl bg-emerald-500/12 border border-emerald-500/20 flex items-center justify-center mx-auto lg:mx-0">
                <ShieldCheck className="size-7 text-emerald-600 dark:text-emerald-400" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
                  Check your email
                </h1>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {`If an account exists for ${email}, we sent a link to reset your password.`}
                </p>
              </div>

              <Button
                className="rounded-lg h-11 w-full font-medium text-sm cursor-pointer"
                onClick={() => router.push("/login")}
              >
                Back to sign in
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AuthCenterLayout>
  );
}
