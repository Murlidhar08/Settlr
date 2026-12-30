"use client";

import { checkContactNoUnique, checkUsernameUnique } from "@/actions/user.actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DocumentList } from "@/components/user/document-list";
import { DocumentUpload } from "@/components/user/document-upload";
import { emailVerifiedOptions, userStatusList } from "@/lib/constants/common";
import { UserStatus } from "@/lib/generated/prisma/enums";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useCreateUser, useUpdateUser } from "@/tanstacks/user";
import { getUniqueUserName } from "@/utility/common-function";
import { parseRoles, Role, USER_ROLE_OPTIONS } from "@/utility/users-fn";
import { zodResolver } from "@hookform/resolvers/zod";
import { AtSign, Loader2, Save, Wand2 } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

const userSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  emailVerified: z.boolean(),
  contactNo: z.string().optional().or(z.literal("")),
  username: z.string().min(3, "Username must be at least 3 characters"),
  status: z.string(),
  occupation: z.string().optional(),
  address: z.string().optional(),
  description: z.string().optional(),
  role: z.string(),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserFormProps {
  initialData?: any;
  backUrl?: Route;
}

export default function UserForm({ initialData, backUrl }: UserFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isEdit = !!initialData;
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();

  const initialRoleString = initialData
    ? Array.isArray(initialData.roleTypes)
      ? initialData.roleTypes.join(",")
      : initialData.role || "user"
    : "user";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: initialData
      ? {
          name: initialData.name || "",
          email: initialData.email || "",
          emailVerified: initialData.emailVerified ?? false,
          contactNo: initialData.contactNo || "",
          username: initialData.username || getUniqueUserName(initialData.name),
          status: initialData.status || UserStatus.pendingapproval,
          occupation: initialData.occupation || "",
          address: initialData.address || "",
          description: initialData.description || "",
          role: initialRoleString,
        }
      : {
          status: UserStatus.pendingapproval,
          emailVerified: false,
          role: "user",
          username: getUniqueUserName(),
        },
  });

  const name = watch("name");
  const selectedRoles = watch("role");
  const currentRolesList = parseRoles(selectedRoles);

  const toggleRole = (role: Role) => {
    let updated: Role[];
    if (currentRolesList.includes(role)) {
      updated = currentRolesList.filter((r) => r !== role);
      if (updated.length === 0) updated = ["user"];
    } else {
      updated = [...currentRolesList, role];
    }
    setValue("role", updated.join(","), { shouldValidate: true });
  };

  const handleBack = () => {
    if (!backUrl) {
      router.back();
    } else {
      router.push(backUrl);
    }
  };

  const onSubmit = async (values: UserFormValues) => {
    setLoading(true);
    try {
      const isUnique = await checkUsernameUnique(
        values.username,
        initialData?.id
      );
      if (!isUnique) {
        toast.error("Username already taken");
        setLoading(false);
        return;
      }

      if (values.contactNo?.trim()) {
        const isContactUnique = await checkContactNoUnique(
          values.contactNo,
          initialData?.id
        );
        if (!isContactUnique) {
          toast.error("Contact number is already in use");
          setLoading(false);
          return;
        }
      }

      if (isEdit) {
        await updateUserMutation.mutateAsync({
          id: initialData.id,
          data: values,
        });
        toast.success("User updated");
        router.push(`/admin/user/${initialData.id}` as any);
      } else {
        await createUserMutation.mutateAsync(values);
        toast.success("User created");
        router.push("/admin/user");
      }
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(isEdit ? "Failed to update user" : "Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Basic info */}
      <section className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border/70 bg-muted/30">
          <h2 className="text-sm font-medium text-foreground">Basic info</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Full name
            </Label>
            <Input
              {...register("name")}
              placeholder="Full name"
              className="h-10 rounded-lg border-border/80 bg-background text-sm"
            />
            {errors.name && (
              <p className="text-xs text-rose-700 dark:text-rose-400">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Username
            </Label>
            <div className="relative">
              <AtSign
                className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
                strokeWidth={1.5}
              />
              <Input
                {...register("username")}
                placeholder="username"
                className="pl-9 pr-10 h-10 rounded-lg border-border/80 bg-background text-sm font-mono"
              />
              <button
                type="button"
                onClick={() =>
                  setValue("username", getUniqueUserName(name), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                title="Generate username"
                aria-label="Generate username"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 size-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-muted transition-colors duration-150 cursor-pointer"
              >
                <Wand2 className="size-4" strokeWidth={1.5} />
              </button>
            </div>
            {errors.username && (
              <p className="text-xs text-rose-700 dark:text-rose-400">
                {errors.username.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Email
            </Label>
            <Input
              {...register("email")}
              type="email"
              placeholder="name@example.com"
              className="h-10 rounded-lg border-border/80 bg-background text-sm"
            />
            {errors.email && (
              <p className="text-xs text-rose-700 dark:text-rose-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Phone
            </Label>
            <Input
              {...register("contactNo")}
              placeholder="+91 98765 43210"
              className="h-10 rounded-lg border-border/80 bg-background text-sm font-mono tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* Access & roles */}
      <section className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border/70 bg-muted/30">
          <h2 className="text-sm font-medium text-foreground">
            Access and roles
          </h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Status
              </Label>
              <Select
                items={userStatusList}
                defaultValue={watch("status")}
                onValueChange={(val: any) =>
                  setValue("status", val || "pendingapproval")
                }
              >
                <SelectTrigger className="w-full h-10 rounded-lg border-border/80 bg-background text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/80 shadow-md">
                  {userStatusList.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                      className="rounded-lg text-sm"
                    >
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Email verified
              </Label>
              <Select
                items={emailVerifiedOptions}
                defaultValue={watch("emailVerified") ? "true" : "false"}
                onValueChange={(val: any) =>
                  setValue("emailVerified", val === "true")
                }
              >
                <SelectTrigger className="w-full h-10 rounded-lg border-border/80 bg-background text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/80 shadow-md">
                  {emailVerifiedOptions.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                      className="rounded-lg text-sm"
                    >
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 sm:col-span-2 lg:col-span-1">
              <Label className="text-xs font-medium text-muted-foreground">
                Occupation
              </Label>
              <Input
                {...register("occupation")}
                placeholder="Role or title"
                className="h-10 rounded-lg border-border/80 bg-background text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Assigned roles
            </Label>
            <div className="flex flex-wrap gap-2">
              {USER_ROLE_OPTIONS.map((roleConfig) => {
                const role = roleConfig.id as Role;
                const Icon = roleConfig.icon;
                const isChecked = currentRolesList.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleRole(role)}
                    className={cn(
                      "flex items-center gap-2.5 px-3.5 h-10 rounded-lg border text-sm font-medium transition-colors duration-150 cursor-pointer",
                      isChecked
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border/80 bg-background text-foreground hover:bg-muted/50"
                    )}
                  >
                    <Checkbox
                      checked={isChecked}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="pointer-events-none"
                    />
                    <Icon className="size-4" strokeWidth={1.5} />
                    <span>{roleConfig.label}</span>
                  </button>
                );
              })}
            </div>
            {errors.role && (
              <p className="text-xs text-rose-700 dark:text-rose-400">
                {errors.role.message}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Notes */}
      <section className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border/70 bg-muted/30">
          <h2 className="text-sm font-medium text-foreground">
            Additional details
          </h2>
        </div>
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Address
            </Label>
            <Textarea
              {...register("address")}
              placeholder="Street, city, state"
              className="rounded-lg min-h-24 border-border/80 bg-background text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Notes
            </Label>
            <Textarea
              {...register("description")}
              placeholder="Optional description"
              className="rounded-lg min-h-28 border-border/80 bg-background text-sm"
            />
          </div>
        </div>
      </section>

      {isEdit && (
        <section className="space-y-4">
          <h2 className="text-base font-medium text-foreground">Documents</h2>
          <DocumentUpload userId={initialData.id} />
          <DocumentList userId={initialData.id} isEditable={true} />
        </section>
      )}

      {/* Sticky action bar keeps buttons accessible above mobile keyboard */}
      <div className="sticky bottom-0 z-10 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-background/95 border-t border-border/70 flex items-center justify-end gap-2">
        <Button
          variant="outline"
          type="button"
          onClick={handleBack}
          className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="h-9 rounded-lg px-4 text-sm font-medium gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
              <span>{isEdit ? "Saving..." : "Creating..."}</span>
            </>
          ) : (
            <>
              <Save className="size-4" strokeWidth={1.5} />
              <span>{isEdit ? "Save changes" : "Create user"}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
