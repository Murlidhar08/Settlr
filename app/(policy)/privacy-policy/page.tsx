import type { Metadata } from "next";
import { LegalPageLayout } from "@/app/(policy)/terms-and-services/components/legal-page-layout";
import { getPrivacyPolicySections } from "@/components/policy/privacy-policy-sections";
import { APP } from "@/lib/config/repo";

export const metadata: Metadata = {
  title: `Privacy Policy - ${APP.NAME}`,
  description: `Learn how ${APP.NAME} collects, protects, encrypts, and handles your personal information and authentication credentials.`,
};

export default function PrivacyPolicyPage() {
  const appName = APP.NAME;
  const sections = getPrivacyPolicySections(appName);

  return (
    <LegalPageLayout
      type="privacy"
      title="Privacy Policy"
      subtitle={`Our comprehensive commitment to your privacy, cryptographic security, and the transparent handling of your personal data across ${appName}.`}
      badge="Data Protection & Privacy"
      lastUpdated="October 26, 2026"
      effectiveDate="October 26, 2026"
      sections={sections}
    />
  );
}
