"use client";

// Packages
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Lib
import { authClient, onIdentityChange, signIn } from "@/lib/auth/auth-client";
import { AUTH_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { tran } from "@/lib/languages/i18n";

// Components
import { TurnstileWidget, type TurnstileInstance } from "@/components/auth/turnstile";
import AuthCenterLayout from "@/components/layout/auth-layout";
import { Input } from "@/components/ui/input";
import { itemVariants } from "@/lib/animations";
import DiscordAuth from "./discord-auth";
import EmailAuth from "./email-auth";
import FacebookAuth from "./facebook-auth";
import GoogleAuth from "./google-auth";
import PasskeyAuth from "./passkey-auth";

interface LoginFormProps {
  providers: {
    google: boolean;
    discord: boolean;
    facebook: boolean;
  };
  isAddAccount?: boolean;
  initialErrorCode?: string;
  callbackUrl?: string;
}

export default function LoginForm({
  providers,
  isAddAccount = false,
  initialErrorCode,
  callbackUrl,
}: LoginFormProps) {
  const destinationUrl = callbackUrl || "/dashboard";
  const router = useRouter();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(() =>
    initialErrorCode === "session_expired" ? tran("auth.msg.session_expired") : ""
  );
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [lastLogin, setLastLogin] = useState("");
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const copy = AUTH_PAGES_COPY.login;

  const enabledSocialCount = [providers.google, providers.discord, providers.facebook].filter(Boolean).length;
  const hasSocialLogin = enabledSocialCount > 0;

  // Read last used login method after mount to avoid hydration mismatches
  useEffect(() => {
    setLastLogin(authClient.getLastUsedLoginMethod() || "");
  }, []);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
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
          headers: {
            "x-captcha-response": token,
          },
        };
      }

      const isEmail = emailOrUsername.includes("@");
      const result = isEmail
        ? await signIn.email({ email: emailOrUsername, password }, fetchOptions)
        : await signIn.username({ username: emailOrUsername, password }, fetchOptions);

      if (result.error) {
        setLoading(false);

        turnstileRef.current?.reset();
        setCaptchaToken(null);
        if (result.error.code === "BANNED_USER") {
          router.push(`/banned?reason=${encodeURIComponent(result.error.message || "")}${isAddAccount ? "&add_account=1" : ""}`);
          return;
        }
        if (result.error.code === "SUSPENDED_USER") {
          router.push(`/suspended?reason=${encodeURIComponent(result.error.message || "")}${isAddAccount ? "&add_account=1" : ""}`);
          return;
        }
        setError(result.error.message || "Sign in failed");
      } else if ((result.data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect) {
        // Better Auth twoFactorClient handles navigation to /two-factor
        return;
      } else {
        onIdentityChange();
        window.location.assign(destinationUrl);
      }
    } catch (err) {
      setLoading(false);

      turnstileRef.current?.reset();
      setCaptchaToken(null);
      setError("An error occurred during sign in");
      console.error(err);
    }
  };

  return (
    <AuthCenterLayout labelsList={copy}>
      {/* CENTER FORM AREA */}
      <div className="flex flex-col justify-center max-w-sm mx-auto w-full py-6 lg:py-0">
        <motion.div variants={itemVariants} className="mb-6 space-y-1">
          <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
            Sign in
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your account credentials to continue.
          </p>
        </motion.div>

        <motion.form variants={itemVariants} onSubmit={handleEmailLogin} className="space-y-4">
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
                <span className="size-1.5 rounded-full bg-destructive shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            {/* Email or Username */}
            <div className="space-y-1.5">
              <label htmlFor="login-identifier" className="text-xs font-medium text-foreground/80">
                Email or username
              </label>
              <div className="relative group">
                <Input
                  id="login-identifier"
                  type="text"
                  tabIndex={1}
                  placeholder="name@company.com"
                  className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  required
                  autoFocus={true}
                />
                {emailOrUsername.includes("@") ? (
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
                ) : (
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4 pointer-events-none" />
                )}
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="login-password" className="text-xs font-medium text-foreground/80">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  className="h-11 rounded-lg pl-3.5 pr-10 bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  tabIndex={2}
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

              <TurnstileWidget
                ref={turnstileRef}
                action="sign_in"
                onSuccess={(token) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken(null)}
                onError={() => setCaptchaToken(null)}
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <EmailAuth
              lastLogin={lastLogin}
              loading={loading}
            />

            <PasskeyAuth
              lastLogin={lastLogin}
              loading={loading}
              setLoading={setLoading}
              callbackUrl={destinationUrl}
            />
          </div>
        </motion.form>

        {hasSocialLogin && (
          <>
            <motion.div variants={itemVariants} className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/70"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-3 text-muted-foreground font-medium">
                  Or continue with
                </span>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className={`grid ${enabledSocialCount >= 2 ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
              {providers.google && (
                <GoogleAuth
                  lastLogin={lastLogin}
                  loading={loading}
                  setLoading={setLoading}
                  callbackUrl={destinationUrl} />
              )}

              {providers.discord && (
                <DiscordAuth
                  lastLogin={lastLogin}
                  loading={loading}
                  setLoading={setLoading}
                  callbackUrl={destinationUrl} />
              )}

              {providers.facebook && (
                <FacebookAuth
                  lastLogin={lastLogin}
                  loading={loading}
                  setLoading={setLoading}
                  callbackUrl={destinationUrl} />
              )}
            </motion.div>
          </>
        )}
      </div>

      {/* SIGN UP */}
      <div>
        {!isAddAccount && (
          <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-border/70">
            <p className="text-center text-sm text-muted-foreground">
              {"Don't have an account?"}{" "}
              <Link
                href={(callbackUrl ? `/signup?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/signup") as any}
                className="font-medium text-primary hover:underline"
              >
                Create account
              </Link>
            </p>
          </motion.div>
        )}
      </div>
    </AuthCenterLayout >
  );
}
