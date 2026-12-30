"use client";

import type { RefObject } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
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
          "rounded-lg border p-4 transition-colors duration-150",
          confirmedAgeConsent ? "border-primary/40 bg-primary/5" : "border-border/70 bg-card"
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
            className="flex flex-col items-start gap-1 text-sm font-medium leading-snug cursor-pointer select-none"
          >
            <span>
              I am at least 18 years old, or have verifiable parental/guardian consent.
            </span>
            <span className="text-xs font-normal text-muted-foreground">
              Required under applicable data protection laws.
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

      <div className="sticky bottom-0 -mx-1 px-1 pt-3 pb-2 bg-background/95 border-t border-border/70 flex flex-col sm:flex-row gap-2.5">
        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={onBack}
          className="rounded-lg h-11 sm:w-28 font-medium text-sm gap-2 cursor-pointer"
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>

        <Button
          disabled={!acceptedPolicy || !confirmedAgeConsent || loading}
          type="submit"
          className="flex-1 rounded-lg h-11 text-sm font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              Creating account...
            </span>
          ) : (
            "Create account"
          )}
        </Button>
      </div>
    </form>
  );
}
