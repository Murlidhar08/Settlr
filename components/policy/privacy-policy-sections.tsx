import type { LegalSection } from "@/app/(policy)/terms-and-services/components/legal-page-layout";
import { DEFAULT_CONFIG } from "@/lib/config/repo";

export function getPrivacyPolicySections(appName: string): LegalSection[] {
  return [
    {
      id: "overview",
      title: "Overview & Commitment",
      content: (
        <>
          <p>
            Welcome to <strong>{appName}</strong>. We are committed to safeguarding your privacy and protecting the confidentiality of your personal and authentication data. This Privacy Policy details how we collect, process, store, and protect your information when you access our platform, use our authentication services, or interact with our system.
          </p>
          <p>
            We adhere to global privacy principles, including the European Union General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA). By registering, signing in, or using {appName}, you acknowledge and agree to the practices described in this policy.
          </p>
        </>
      ),
    },
    {
      id: "information-collected",
      title: "Information We Collect",
      content: (
        <>
          <p>
            We strictly limit the data we collect to information essential for providing secure authentication, account integrity, and core platform capabilities:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Profile &amp; Identity Information:</strong> When creating an account, we collect your full name, email address, username, and encrypted password credentials.
            </li>
            <li>
              <strong>Passkey &amp; WebAuthn Credentials:</strong> If you enable Passkey authentication, we store your public key identifier and credential ID. Biometric data (Face ID, Touch ID, Windows Hello) stays on your device and is never transmitted to {appName}.
            </li>
            <li>
              <strong>Multi-Factor Authentication (MFA/2FA):</strong> Encrypted TOTP secret seeds or hashed single-use backup recovery codes generated to secure your login sessions.
            </li>
            <li>
              <strong>Security &amp; Audit Logs:</strong> Timestamped records of authentication attempts, active sessions, IP addresses, user-agent details, and security events used solely to protect your account against unauthorized access.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "how-we-use-data",
      title: "How We Use Your Information",
      content: (
        <>
          <p>
            We do not sell, rent, or trade your personal data to advertisers or data brokers. Your data is used exclusively for:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 border-y border-border/70 divide-y md:divide-y-0 md:gap-px bg-border/60 my-4">
            <div className="p-4 bg-background">
              <h4 className="font-medium text-foreground mb-1 text-sm">Identity and authentication</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Authenticating credentials, issuing secure cryptographically signed session tokens, and validating multi-factor verification.
              </p>
            </div>
            <div className="p-4 bg-background">
              <h4 className="font-medium text-foreground mb-1 text-sm">Threat prevention</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Detecting anomalous logins, thwarting brute-force attacks, enforcing rate limits, and investigating malicious activities.
              </p>
            </div>
            <div className="p-4 bg-background">
              <h4 className="font-medium text-foreground mb-1 text-sm">Critical communications</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Transmitting critical transactional emails including password resets, account deletion confirmations, and security notifications.
              </p>
            </div>
            <div className="p-4 bg-background">
              <h4 className="font-medium text-foreground mb-1 text-sm">Regulatory compliance</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Maintaining minimum audit trails and compliance records required under financial and cybersecurity laws.
              </p>
            </div>
          </div>
        </>
      ),
    },
    {
      id: "security-encryption",
      title: "Security & Encryption Architecture",
      content: (
        <>
          <p>
            {appName} employs defense-in-depth security standards across all layers of our application stack:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Data in Transit:</strong> All web traffic and API calls are strictly encrypted using Transport Layer Security (TLS 1.3) with HSTS enforcement.
            </li>
            <li>
              <strong>Password Hashing:</strong> Passwords are cryptographically salted and hashed using state-of-the-art memory-hard algorithms before storage in PostgreSQL. Plaintext passwords are never saved or logged.
            </li>
            <li>
              <strong>CSRF &amp; Origin Defense:</strong> All state-changing mutation requests are verified against allowed origin domains to defend against Cross-Site Request Forgery (CSRF).
            </li>
            <li>
              <strong>Session Lifecycle Management:</strong> Users can inspect and terminate active sessions across devices at any time with immediate cryptographic invalidation.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "third-party-integrations",
      title: "Third-Party Subprocessors & Integrations",
      content: (
        <>
          <p>
            We only partner with trusted service providers who adhere to strict data protection standards:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Cloudflare Turnstile:</strong> We use privacy-preserving Turnstile verification to stop automated bots without harvesting personal data, cookies, or browsing history.
            </li>
            <li>
              <strong>OAuth Providers (Google, Discord, Facebook):</strong> If you choose social login, we receive basic verified identity attributes (email, name, provider ID) strictly to link your account.
            </li>
            <li>
              <strong>Database &amp; Cloud Infrastructure:</strong> Managed enterprise PostgreSQL infrastructure with automated encrypted backups and network isolation.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "data-retention-deletion",
      title: "Data Retention & Permanent Deletion",
      content: (
        <>
          <p>
            We store your personal data only as long as your account remains active or as required by law.
          </p>
          <div className="border-l-2 border-destructive pl-4 py-1 my-3">
            <h4 className="font-medium text-destructive text-sm mb-1">Right to permanent erasure</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              You can initiate permanent account deletion at any time from your security settings. Upon confirmation via token verification, your profile, sessions, documents, and credentials will be permanently erased from our active database.
            </p>
          </div>
        </>
      ),
    },
    {
      id: "user-rights",
      title: "Your Privacy Rights (GDPR & CCPA)",
      content: (
        <>
          <p>
            Depending on your jurisdiction, you enjoy the following enforceable rights:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Right of Access:</strong> Request a full copy of the personal information we hold about you.</li>
            <li><strong>Right to Rectification:</strong> Update inaccurate or incomplete account details directly through your settings.</li>
            <li><strong>Right to Erasure (&quot;Right to be Forgotten&quot;):</strong> Request immediate deletion of your personal data.</li>
            <li><strong>Right to Data Portability:</strong> Export your account data in a structured, machine-readable format.</li>
            <li><strong>Right to Object:</strong> Restrict or object to specific processing of your information.</li>
          </ul>
        </>
      ),
    },
    {
      id: "cookies",
      title: "Cookies & Local Storage",
      content: (
        <>
          <p>
            {appName} uses only strictly necessary cookies required for platform functionality and session authentication:
          </p>
          <div className="overflow-x-auto my-4 border-y border-border/70">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 text-foreground font-medium">
                <tr>
                  <th className="py-2.5 px-3">Cookie</th>
                  <th className="py-2.5 px-3">Purpose</th>
                  <th className="py-2.5 px-3">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-muted-foreground">
                <tr>
                  <td className="py-2.5 px-3 font-mono text-foreground">better-auth.session_token</td>
                  <td className="py-2.5 px-3">HttpOnly authentication token</td>
                  <td className="py-2.5 px-3 tabular-nums">Session or 30 days</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-mono text-foreground">better-auth.two_factor</td>
                  <td className="py-2.5 px-3">Temporary challenge token for 2FA</td>
                  <td className="py-2.5 px-3 tabular-nums">5 minutes</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-mono text-foreground">theme</td>
                  <td className="py-2.5 px-3">Stores your light or dark preference</td>
                  <td className="py-2.5 px-3">Persistent</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs">
            We do not use invasive third-party tracking, cross-site profiling, session replay recording, or advertising cookies, and fonts are self-hosted without sending visitor IP addresses to external font providers at runtime.
          </p>
        </>
      ),
    },
    {
      id: "children-privacy",
      title: "Children’s Privacy & Age Eligibility",
      content: (
        <>
          <p>
            {appName} is intended for individuals who are at least 18 years of age (or the age of digital consent in their jurisdiction). Users under 18 may only register or use the platform with verifiable consent from a parent or legal guardian, where applicable under laws such as India&apos;s Digital Personal Data Protection (DPDP) Act and GDPR.
          </p>
          <p>
            If we learn that personal data from a minor was collected without required parental or guardian consent, we will promptly delete the associated account and records upon request.
          </p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Policy Updates & Contact Information",
      content: (
        <>
          <p>
            We may update this Privacy Policy periodically to reflect technical enhancements, security audits, or regulatory requirements. Any material changes will be announced via platform notification or email prior to taking effect.
          </p>
          <p>
            If you have questions, feedback, or wish to exercise your rights, contact our Data Protection Officer at:
          </p>
          <div className="border-l-2 border-primary pl-4 py-1 text-sm space-y-1 my-2">
            <p className="font-medium text-foreground">{appName} Privacy</p>
            <p className="text-muted-foreground">Email: <a href={`mailto:${DEFAULT_CONFIG.SUPPORT_EMAIL}`} className="text-primary hover:underline">{DEFAULT_CONFIG.SUPPORT_EMAIL}</a></p>
          </div>
        </>
      ),
    },
  ];
}
