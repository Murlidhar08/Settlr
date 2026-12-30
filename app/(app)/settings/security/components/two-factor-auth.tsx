"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth/auth-client";
import { APP } from "@/lib/config/repo";
import { toast } from "@/lib/utils/toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

const QRCode = dynamic(() => import("react-qr-code"), {
  ssr: false,
  loading: () => <Skeleton className="size-44 rounded-lg" />,
});

const passwordSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

const tokenSchema = z.object({
  token: z.string().length(6, "Enter a 6-digit code"),
});

type PasswordForm = z.infer<typeof passwordSchema>;
type TokenForm = z.infer<typeof tokenSchema>;

type TwoFactorData = {
  totpURI: string;
  backupCodes: string[];
};

export function TwoFactorAuth({ isEnabled }: { isEnabled: boolean }) {
  const [twoFactorData, setTwoFactorData] = useState<TwoFactorData | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  async function enable2FA(values: PasswordForm) {
    const result = await authClient.twoFactor.enable({
      password: values.password,
      issuer: APP.NAME,
    });

    if (result.error) {
      toast.error(result.error.message ?? "Failed to enable 2FA");
      return;
    }

    if (result.data && "totpURI" in result.data) {
      setTwoFactorData({
        totpURI: result.data.totpURI,
        backupCodes: result.data.backupCodes,
      });
      reset();
    } else {
      toast.error("Failed to generate TOTP setup data");
    }
  }

  async function disable2FA(values: PasswordForm) {
    await authClient.twoFactor.disable(
      { password: values.password },
      {
        onSuccess: () => {
          toast.success("Two-factor authentication disabled");
          reset();
          router.refresh();
        },
        onError: (error) => {
          toast.error(error?.error?.message ?? "Failed to disable 2FA");
        },
      }
    );
  }

  if (twoFactorData) {
    return (
      <QRCodeVerify
        {...twoFactorData}
        onDone={() => setTwoFactorData(null)}
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit(isEnabled ? disable2FA : enable2FA)}
      className="space-y-5"
    >
      <div className="space-y-2">
        <label className="block text-xs font-medium text-muted-foreground">
          Confirm your password
        </label>
        <Input
          {...register("password")}
          type="password"
          className="h-10 rounded-lg bg-background border-border/70 text-sm"
        />
        {errors.password && (
          <p className="text-xs text-rose-700 dark:text-rose-400">
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          variant={isEnabled ? "outline" : "default"}
          disabled={isSubmitting}
          className={
            isEnabled
              ? "h-9 rounded-lg px-4 text-sm font-medium border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors duration-150 cursor-pointer"
              : "h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
          }
        >
          <LoadingSwap isLoading={isSubmitting}>
            {isEnabled ? "Disable 2FA" : "Set up 2FA"}
          </LoadingSwap>
        </Button>
      </div>
    </form>
  );
}

function QRCodeVerify({
  totpURI,
  backupCodes,
  onDone,
}: TwoFactorData & { onDone: () => void }) {
  const [completed, setCompleted] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<TokenForm>({
    resolver: zodResolver(tokenSchema),
  });

  async function verifyCode(values: TokenForm) {
    await authClient.twoFactor.verifyTotp(
      { code: values.token },
      {
        onSuccess: () => {
          toast.success("Two-factor authentication enabled");
          setCompleted(true);
          router.refresh();
        },
        onError: (error) => {
          toast.error(error?.error?.message ?? "Invalid verification code");
        },
      }
    );
  }

  if (completed) {
    return (
      <div className="space-y-5">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
            />
            Two-factor authentication enabled
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Save these recovery codes in a secure location. Each code can be used once if you lose access to your authenticator app.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-muted/40 border border-border/70">
          {backupCodes.map((code) => (
            <div
              key={code}
              className="flex items-center justify-center py-2 px-3 rounded-lg bg-background border border-border/70 font-mono text-xs tabular-nums text-foreground"
            >
              {code}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(backupCodes.join("\n"));
              toast.success("Recovery codes copied");
            }}
            className="h-9 rounded-lg px-4 text-sm font-medium gap-2 cursor-pointer"
          >
            <Copy className="size-4" strokeWidth={1.5} />
            <span>Copy codes</span>
          </Button>
          <Button
            type="button"
            onClick={onDone}
            className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
          >
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(verifyCode)} className="space-y-6">
      <p className="text-sm text-muted-foreground leading-relaxed">
        Scan this QR code with your authenticator app, then enter the 6-digit verification code below.
      </p>

      <div className="flex justify-center p-6 rounded-xl bg-white border border-border/70 w-fit mx-auto">
        <QRCode size={176} value={totpURI} />
      </div>

      <div className="space-y-2 max-w-xs mx-auto">
        <label className="block text-xs font-medium text-muted-foreground">
          Verification code
        </label>
        <Input
          {...register("token")}
          inputMode="numeric"
          autoComplete="one-time-code"
          className="h-10 rounded-lg bg-background border-border/70 font-mono text-center text-base tabular-nums tracking-[0.3em] pl-[0.3em]"
          placeholder="000000"
        />
        {errors.token && (
          <p className="text-xs text-rose-700 dark:text-rose-400">
            {errors.token.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
        >
          <LoadingSwap isLoading={isSubmitting}>Verify and enable</LoadingSwap>
        </Button>
      </div>
    </form>
  );
}
