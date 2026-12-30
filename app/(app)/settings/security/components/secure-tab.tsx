import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth/auth-client";
import { tran } from "@/lib/languages/i18n";
import { toast } from "@/lib/utils/toast";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";

export function SecureTab({
  hasPasswordAccount,
}: {
  email: string;
  hasPasswordAccount?: boolean;
}) {
  return (
    <section className="rounded-xl border border-border/70 bg-card overflow-hidden">
      {hasPasswordAccount === undefined ? (
        <div className="p-6 space-y-4">
          <Skeleton className="h-4 w-32 rounded-md" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      ) : hasPasswordAccount ? (
        <ChangePasswordForm />
      ) : (
        <SetPasswordForm />
      )}
    </section>
  );
}

type ChangePasswordFormValues = {
  currentPassword: string;
  newPassword: string;
  revokeOtherSessions: boolean;
};

function ChangePasswordForm() {
  const { data: session } = authClient.useSession();
  const userEmail = session?.user?.email || "";

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<ChangePasswordFormValues>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      revokeOtherSessions: false,
    },
  });

  async function onSubmit(values: ChangePasswordFormValues) {
    await authClient.changePassword(values, {
      onSuccess: () => {
        toast.success(tran("security.access.msg.password_updated"));
        reset();
      },
      onError: (error) => {
        toast.error(
          error?.error?.message ?? tran("security.access.msg.password_update_failed")
        );
      },
    });
  }

  return (
    <div className="divide-y divide-border/70">
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground">
              {tran("security.access.current_password")}
            </label>
            <Input
              {...register("currentPassword", {
                required: tran("security.access.required"),
              })}
              type="password"
              className="h-10 rounded-lg bg-background border-border/70 text-sm transition-colors duration-150"
            />
            {errors.currentPassword && (
              <p className="text-xs text-rose-700 dark:text-rose-400">
                {tran("security.access.msg.enter_current_password")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground">
              {tran("security.access.new_password")}
            </label>
            <Input
              {...register("newPassword", {
                required: tran("security.access.required"),
                minLength: 8,
              })}
              type="password"
              className="h-10 rounded-lg bg-background border-border/70 text-sm transition-colors duration-150"
            />
            {errors.newPassword && (
              <p className="text-xs text-rose-700 dark:text-rose-400">
                {tran("security.access.min_length_8")}
              </p>
            )}
          </div>
        </div>

        <label
          htmlFor="revoke-sessions"
          className="flex items-center gap-3 rounded-lg border border-border/70 bg-muted/30 px-4 py-3 cursor-pointer hover:bg-muted/50 transition-colors duration-150"
        >
          <Checkbox
            checked={watch("revokeOtherSessions")}
            onCheckedChange={(checked) =>
              setValue("revokeOtherSessions", Boolean(checked))
            }
            id="revoke-sessions"
          />
          <span className="text-sm text-foreground">
            {tran("security.access.revoke_others_label")}
          </span>
        </label>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
          >
            <LoadingSwap isLoading={isSubmitting}>
              {tran("security.access.update_password")}
            </LoadingSwap>
          </Button>
        </div>
      </form>

      <div className="p-6 bg-muted/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            {tran("security.access.forgot_password_title")}
          </p>
          <p className="text-xs text-muted-foreground">
            {tran("security.access.forgot_password_description")}
          </p>
        </div>

        <BetterAuthActionButton
          type="button"
          variant="outline"
          className="h-9 rounded-lg px-4 text-sm font-medium gap-2 shrink-0 transition-colors duration-150 cursor-pointer"
          successMessage={tran("security.access.msg.recovery_link_sent")}
          action={() =>
            authClient.requestPasswordReset({
              email: userEmail,
              redirectTo: "/reset-password",
            })
          }
        >
          <Mail className="size-4" strokeWidth={1.5} />
          <span>{tran("security.access.send_reset_link")}</span>
        </BetterAuthActionButton>
      </div>
    </div>
  );
}

function SetPasswordForm() {
  const { data: session } = authClient.useSession();
  const userEmail = session?.user?.email || "";

  return (
    <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">
          {tran("security.access.password_not_set")}
        </p>
        <p className="text-xs text-muted-foreground">
          {tran("security.access.password_not_set_description")}
        </p>
      </div>

      <BetterAuthActionButton
        type="button"
        variant="outline"
        className="h-9 rounded-lg px-4 text-sm font-medium gap-2 shrink-0 transition-colors duration-150 cursor-pointer"
        successMessage={tran("security.access.msg.recovery_link_sent")}
        action={() =>
          authClient.requestPasswordReset({
            email: userEmail,
            redirectTo: "/reset-password",
          })
        }
      >
        <Mail className="size-4" strokeWidth={1.5} />
        <span>{tran("security.access.initialize_password_setup")}</span>
      </BetterAuthActionButton>
    </div>
  );
}
