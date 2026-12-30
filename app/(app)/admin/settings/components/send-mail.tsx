"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/auth-client";
import { tran } from "@/lib/languages/i18n";
import { toast } from "@/lib/utils/toast";
import { useTestSmtpConfig } from "@/tanstacks/admin";
import { Loader2, Send } from "lucide-react";
import { useEffect, useState } from "react";

interface SendMailProps {
  form: any;
}

export function SendMail({ form }: SendMailProps) {
  const [testingEmail, setTestingEmail] = useState(false);
  const [testRecipient, setTestRecipient] = useState("");
  const testSmtpConfigMutation = useTestSmtpConfig();
  const { data: session } = authClient.useSession();

  useEffect(() => {
    if (!testRecipient && session?.user?.email) {
      setTestRecipient(session.user.email);
    }
  }, [session?.user?.email, testRecipient]);

  const handleSendTestEmail = async () => {
    const values = form.getValues();
    const recipient = testRecipient.trim();

    if (!recipient) {
      toast.error(tran("admin.app_config.msg.recipient_email_required"));
      return;
    }

    if (!values.smtpHost || !values.smtpPort || !values.smtpUser) {
      toast.error(tran("admin.app_config.msg.smtp_required_for_test"));
      return;
    }

    setTestingEmail(true);
    try {
      await testSmtpConfigMutation.mutateAsync({
        smtpHost: values.smtpHost,
        smtpPort: Number(values.smtpPort),
        smtpUser: values.smtpUser,
        smtpPass: values.smtpPass || null,
        smtpSecure: !!values.smtpSecure,
        fromEmail: values.fromEmail || null,
        toEmail: recipient,
      });
      toast.success(tran("admin.app_config.msg.test_email_success"));
    } catch (error: any) {
      toast.error(
        error.message || tran("admin.app_config.msg.test_email_failed")
      );
    } finally {
      setTestingEmail(false);
    }
  };

  return (
    <div className="pt-4 border-t border-border/70 space-y-3">
      <div className="space-y-0.5">
        <h3 className="text-sm font-medium text-foreground">Test email</h3>
        <p className="text-xs text-muted-foreground">
          Send a test message to verify SMTP connectivity
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          type="email"
          value={testRecipient}
          onChange={(e) => setTestRecipient(e.target.value)}
          placeholder="Recipient email"
          className="h-9 rounded-lg border-border/80 bg-background text-sm flex-1"
        />
        <Button
          type="button"
          variant="outline"
          disabled={testingEmail}
          onClick={handleSendTestEmail}
          className="h-9 px-4 rounded-lg text-xs font-medium gap-2 shrink-0 cursor-pointer transition-colors duration-150"
        >
          {testingEmail ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="size-4" strokeWidth={1.5} />
              <span>Send test</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
