"use client";

import type { RefObject } from "react";
import { ArrowLeft } from "lucide-react";
import { TurnstileWidget, type TurnstileInstance } from "@/components/auth/turnstile";
import { getPrivacyPolicySections } from "@/components/policy/privacy-policy-sections";
import { ScrollablePolicyAcceptance } from "@/components/policy/scrollable-policy-acceptance";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { APP } from "@/lib/config/repo";
import { cn } from "@/lib/utils";

export interface SignupPolicyStepProps {
  acceptedPolicy: boolean;
  onAcceptedPolicyChange: (accepted: boolean) => void;
  confirmedAgeConsent: boolean;
  onConfirmedAgeConsentChange: (confirmed: boolean) => void;
  loading: boolean;
  turnstileRef: RefObject<TurnstileInstance | null>;
  onCaptchaSuccess: (token: string) => void;
  onCaptchaReset: () => void;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SignupPolicyStep({
  acceptedPolicy,
  onAcceptedPolicyChange,
  confirmedAgeConsent,
  onConfirmedAgeConsentChange,
  loading,
  turnstileRef,
  onCaptchaSuccess,
  onCaptchaReset,
  onBack,
  onSubmit,
}: SignupPolicyStepProps) {
  const sections = getPrivacyPolicySections(APP.NAME);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <ScrollablePolicyAcceptance
        sections={sections}
        checked={acceptedPolicy}
        onCheckedChange={onAcceptedPolicyChange}
        checkboxLabel={`I have read and accept the ${APP.NAME} Privacy Policy`}
      />

      {/* Age & Parental Consent Attestation */}
      <div
        className={cn(
          "rounded-2xl border p-4 transition-all duration-200",
          confirmedAgeConsent ? "border-primary/50 bg-primary/5" : "border-border bg-card"
        )}
      >
        <div className="flex items-start gap-3">
          <Checkbox
            id="confirm-age-consent"
            checked={confirmedAgeConsent}
            onCheckedChange={(val) => onConfirmedAgeConsentChange(Boolean(val))}
            className="mt-0.5 cursor-pointer"
          />
          <Label
            htmlFor="confirm-age-consent"
            className="flex flex-col items-start gap-1 text-sm font-medium leading-relaxed cursor-pointer select-none"
          >
            <span>
              I confirm that I am at least 18 years old, or have verifiable parental/guardian consent where permitted by law.
            </span>
            <span className="text-xs font-normal text-muted-foreground">
              Required to comply with applicable children&apos;s data protection laws.
            </span>
          </Label>
        </div>
      </div>

      <TurnstileWidget
        ref={turnstileRef}
        action="sign_up"
        onSuccess={onCaptchaSuccess}
        onExpire={onCaptchaReset}
        onError={onCaptchaReset}
      />

      <div className="flex flex-col md:flex-row gap-3 pt-1">
        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={onBack}
          className="rounded-2xl h-14 md:w-32 font-semibold gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        <Button
          disabled={!acceptedPolicy || !confirmedAgeConsent || loading}
          type="submit"
          className="relative flex-1 rounded-2xl min-h-14 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 active:scale-[0.98] cursor-pointer"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Creating account...
            </div>
          ) : (
            "Create Account"
          )}
        </Button>
      </div>
    </form>
  );
}
