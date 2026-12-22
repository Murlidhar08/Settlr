"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "@/lib/utils/toast";
import type { TurnstileInstance } from "@/components/auth/turnstile";
import AuthCenterLayout from "@/components/layout/auth-layout";
import { itemVariants } from "@/lib/animations";
import { authClient } from "@/lib/auth/auth-client";
import { AUTH_PAGES_COPY, formatCopy } from "@/lib/config/auth-error-copy";
import { usernameRegex } from "@/lib/constants/regex-list";
import { cn } from "@/lib/utils";
import { SignupDetailsStep } from "./signup-details-step";
import { SignupPolicyStep } from "./signup-policy-step";

type SignupStep = "details" | "policy";

interface SignupFormProps {
  callbackUrl?: string;
}

export function SignupForm({ callbackUrl }: SignupFormProps) {
  const loginHref = callbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/login";
  const [step, setStep] = useState<SignupStep>("details");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [confirmedAgeConsent, setConfirmedAgeConsent] = useState(false);

  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const turnstileRef = useRef<TurnstileInstance>(null);
  const copy = AUTH_PAGES_COPY.signup;
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  // Debounced username availability check
  useEffect(() => {
    if (!username) {
      setUsernameAvailable(null);
      return;
    }

    if (username.length < 3) {
      setUsernameAvailable(false);
      return;
    }

    if (!usernameRegex.test(username)) {
      setUsernameAvailable(false);
      return;
    }

    const checkAvailability = async () => {
      setCheckingUsername(true);
      try {
        const result = await authClient.isUsernameAvailable({ username });
        setUsernameAvailable(Boolean(result.data?.available));
      } catch (err) {
        console.error("Error checking username availability:", err);
        setUsernameAvailable(false);
      } finally {
        setCheckingUsername(false);
      }
    };

    const delayDebounceFn = setTimeout(checkAvailability, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [username]);

  const validateDetails = (): boolean => {
    if (!usernameRegex.test(username)) {
      setError("Username can only contain letters, numbers, underscores, and hyphens");
      return false;
    }

    if (username.length < 3) {
      setError("Username must be at least 3 characters long");
      return false;
    }

    if (checkingUsername) {
      setError("Checking username availability...");
      return false;
    }

    if (usernameAvailable === false) {
      setError("Please choose an available username");
      return false;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      return false;
    }

    return true;
  };

  const handleContinueToPolicy = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validateDetails()) return;
    setStep("policy");
  };

  const handleBackToDetails = () => {
    setError("");
    setStep("details");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateDetails()) {
      setStep("details");
      return;
    }

    if (!acceptedPolicy) {
      setError("Please read and accept the Privacy Policy to create your account");
      return;
    }

    if (!confirmedAgeConsent) {
      setError("Please confirm that you meet the minimum age (18+) or parental consent requirement");
      return;
    }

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

      const result = await authClient.signUp.email(
        {
          email,
          name,
          password,
          username,
        },
        fetchOptions
      );

      if (result.error) {
        turnstileRef.current?.reset();
        setCaptchaToken(null);
        setError(result.error.message || "Signup failed");
      } else {
        toast.success(
          formatCopy("Registration successful! Please check your email for a link to confirm your account.")
        );
        router.push(loginHref as any);
      }
    } catch (err) {
      turnstileRef.current?.reset();
      setCaptchaToken(null);
      setError("An error occurred during signup");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCenterLayout
      labelsList={copy}
      footer={
        step === "details" && (
          <div className="space-y-2 text-center text-sm">
            <p className="text-muted-foreground">
              {"Already have an account?"}{" "}
              <Link href={loginHref as any} className="font-bold text-primary hover:text-primary/80 transition-colors">
                Sign In
              </Link>
            </p>
            <p className="text-xs text-muted-foreground/75">
              By creating an account, you agree to our{" "}
              <Link
                href={"/terms-and-services" as any}
                className="underline hover:text-primary transition-colors font-medium"
              >
                Terms &amp; Services
              </Link>{" "}
              and{" "}
              <Link
                href={"/privacy-policy" as any}
                className="underline hover:text-primary transition-colors font-medium"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        )
      }
    >
      {/* CENTER FORM AREA */}
      <div
        className={cn(
          "flex flex-col justify-center mx-auto w-full transition-all duration-300",
          step === "details" ? "max-w-sm py-8 lg:py-0" : "max-w-lg py-8"
        )}
      >
        <motion.div variants={itemVariants} className="mb-6 flex justify-between items-end-safe">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
            {step === "details" ? "Create account" : "Accept Privacy Policy"}
          </h2>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary mb-2 break">
            <span>Step {step === "details" ? "1" : "2"} of 2</span>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-4">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20 flex items-center gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {step === "details" ? (
              <motion.div
                key="details-step"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <SignupDetailsStep
                  name={name}
                  onNameChange={setName}
                  username={username}
                  onUsernameChange={setUsername}
                  email={email}
                  onEmailChange={setEmail}
                  password={password}
                  onPasswordChange={setPassword}
                  confirmPassword={confirmPassword}
                  onConfirmPasswordChange={setConfirmPassword}
                  usernameAvailable={usernameAvailable}
                  checkingUsername={checkingUsername}
                  onContinue={handleContinueToPolicy}
                />
              </motion.div>
            ) : (
              <motion.div
                key="policy-step"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
              >
                <SignupPolicyStep
                  acceptedPolicy={acceptedPolicy}
                  onAcceptedPolicyChange={setAcceptedPolicy}
                  confirmedAgeConsent={confirmedAgeConsent}
                  onConfirmedAgeConsentChange={setConfirmedAgeConsent}
                  loading={loading}
                  turnstileRef={turnstileRef}
                  onCaptchaSuccess={(token) => setCaptchaToken(token)}
                  onCaptchaReset={() => setCaptchaToken(null)}
                  onBack={handleBackToDetails}
                  onSubmit={handleSubmit}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </AuthCenterLayout>
  );
}
