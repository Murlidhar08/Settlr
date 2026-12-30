"use client";

import { useEffect, useState } from "react";
import { AtSign, Check, Info, Loader2, Mail, Phone, User, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { checkContactNoUnique } from "@/actions/user.actions";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { authClient } from "@/lib/auth/auth-client";
import { tran } from "@/lib/languages/i18n";
import { toast } from "@/lib/utils/toast";
import { useCurrentUser } from "@/tanstacks/user";
import { EditProfileAvatar } from "./edit-profile-avatar";
import { EditProfileFormField } from "./edit-profile-form-field";
import { EditProfileSkeleton } from "./edit-profile-skeleton";

type ProfileFormValues = {
  name: string;
  username: string;
  email: string;
  contactNo?: string;
};

export function EditProfileView() {
  const router = useRouter();
  const { data: user, isLoading: isUserLoading } = useCurrentUser();

  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<ProfileFormValues>({
    defaultValues: {
      name: user?.name || "",
      username: user?.username || "",
      email: user?.email || "",
      contactNo: user?.contactNo || "",
    },
  });

  const watchedUsername = watch("username");

  useEffect(() => {
    if (user) {
      reset({
        name: user.name ?? "",
        username: user.username ?? "",
        email: user.email ?? "",
        contactNo: user?.contactNo || "",
      });
    }
  }, [user, reset]);

  useEffect(() => {
    if (!watchedUsername) {
      setUsernameAvailable(null);
      return;
    }

    if (user && watchedUsername === user.username) {
      setUsernameAvailable(true);
      return;
    }

    if (watchedUsername.length < 3 || !/^[a-zA-Z0-9_-]+$/.test(watchedUsername)) {
      setUsernameAvailable(false);
      return;
    }

    const checkAvailability = async () => {
      setCheckingUsername(true);
      try {
        const result = await authClient.isUsernameAvailable({
          username: watchedUsername,
        });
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
  }, [watchedUsername, user]);

  if (isUserLoading) return <EditProfileSkeleton />;

  async function onSubmit(data: ProfileFormValues) {
    try {
      if (user && data.username !== user.username && usernameAvailable === false) {
        toast.error("Choose a valid and available username");
        return;
      }

      const cleanCurrentContact = (user?.contactNo || "").trim().replace(/\D/g, "");
      const cleanNewContact = (data.contactNo || "").trim().replace(/\D/g, "");
      const isContactChanged = cleanCurrentContact !== cleanNewContact;

      if (isContactChanged && cleanNewContact) {
        const isContactUnique = await checkContactNoUnique(cleanNewContact, user?.id);
        if (!isContactUnique) {
          toast.error("This contact number is already in use by another account");
          return;
        }
      }

      const updateUserResult = await authClient.updateUser({
        name: data.name,
        username: data.username,
        contactNo: cleanNewContact || null,
        ...(isContactChanged ? { contactVerified: false } : {}),
      } as any);

      if (updateUserResult?.error) {
        toast.error(
          updateUserResult.error.message ||
            tran("profile.edit.msg.failed_to_update_profile")
        );
        return;
      }

      if (data.email !== user?.email) {
        const emailResult = await authClient.changeEmail({
          newEmail: data.email,
          callbackURL: "/settings/profile",
        });
        if (emailResult?.error) {
          toast.error(
            emailResult.error.message ||
              tran("profile.edit.msg.failed_to_change_email")
          );
          return;
        }
        toast.success(tran("profile.edit.msg.verify_email_notice"));
      } else {
        toast.success(tran("profile.edit.msg.profile_updated_successfully"));
      }

      router.refresh();
      router.push("/settings/profile");
    } catch (error) {
      toast.error(tran("profile.edit.msg.something_went_wrong"));
      console.error("Something went wrong", error);
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 pb-8">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
          {tran("profile.edit.title")}
        </h1>
        <p className="text-sm text-muted-foreground">
          Update your profile photo, name, username, and contact number
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden"
      >
        <div className="p-6">
          <EditProfileAvatar user={user} />
        </div>

        <div className="p-6 space-y-5">
          <EditProfileFormField
            label={tran("profile.edit.name_label")}
            icon={User}
            registration={register("name", {
              required: tran("profile.edit.msg.name_required"),
            })}
          />

          <div className="space-y-2">
            <EditProfileFormField
              label="Username"
              icon={AtSign}
              registration={register("username", {
                required: "Username is required",
                onChange: (e) => {
                  setValue(
                    "username",
                    e.target.value.toLowerCase().replace(/\s+/g, "")
                  );
                },
              })}
              rightElement={
                checkingUsername ? (
                  <Loader2
                    className="size-4 text-muted-foreground animate-spin"
                    strokeWidth={1.5}
                  />
                ) : usernameAvailable === true ? (
                  <Check
                    className="size-4 text-emerald-600 dark:text-emerald-400"
                    strokeWidth={1.5}
                  />
                ) : usernameAvailable === false ? (
                  <X
                    className="size-4 text-rose-600 dark:text-rose-400"
                    strokeWidth={1.5}
                  />
                ) : (
                  <AtSign className="size-4" strokeWidth={1.5} />
                )
              }
            />
            {watchedUsername && watchedUsername !== user?.username && (
              <p className="text-xs">
                {checkingUsername ? (
                  <span className="text-muted-foreground">
                    Checking availability...
                  </span>
                ) : usernameAvailable === true ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                    />
                    Username is available
                  </span>
                ) : usernameAvailable === false ? (
                  <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-rose-600 dark:bg-rose-400"
                    />
                    {watchedUsername.length < 3
                      ? "Username must be at least 3 characters"
                      : !/^[a-zA-Z0-9_-]+$/.test(watchedUsername)
                        ? "Only letters, numbers, underscores, and hyphens allowed"
                        : "Username is already taken"}
                  </span>
                ) : null}
              </p>
            )}
          </div>

          <EditProfileFormField
            label={tran("profile.phone_number")}
            icon={Phone}
            registration={register("contactNo", {
              onChange: (e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                setValue("contactNo", digits);
              },
            })}
            placeholder={tran("profile.edit.phone_placeholder")}
            maxLength={10}
            onKeyDown={(e) => {
              if (
                !/[0-9]/.test(e.key) &&
                ![
                  "Backspace",
                  "Delete",
                  "ArrowLeft",
                  "ArrowRight",
                  "Tab",
                  "Enter",
                ].includes(e.key) &&
                !e.ctrlKey &&
                !e.metaKey
              ) {
                e.preventDefault();
              }
            }}
          />

          <div className="space-y-2">
            <EditProfileFormField
              label={tran("profile.email_address")}
              icon={Mail}
              type="email"
              disabled={true}
              registration={register("email", {
                required: tran("profile.edit.msg.email_required"),
              })}
            />
            <div className="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
              <Info
                className="size-4 shrink-0 mt-0.5 text-muted-foreground"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{tran("profile.edit.msg.email_verification_notice")}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 bg-muted/20">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/settings/profile")}
            className="h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
          >
            {tran("common.cancel")}
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
          >
            <LoadingSwap isLoading={isSubmitting}>
              <span>{tran("profile.edit.update_profile_button")}</span>
            </LoadingSwap>
          </Button>
        </div>
      </form>
    </div>
  );
}
