"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import { emailRegex } from "@/lib/constants/regex-list";
import { UpdateSource } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { toast } from "@/lib/utils/toast";
import { useUpdateAppConfig } from "@/tanstacks/admin";
import { UPDATE_SOURCE_OPTIONS, type AdminAppConfigData } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, RefreshCw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { SendMail } from "./send-mail";

function createAppConfigSchema(invalidEmailMessage: string) {
  return z.object({
    smtpHost: z.string().optional().nullable(),
    smtpPort: z.coerce.number().int().optional().nullable(),
    smtpUser: z.string().optional().nullable(),
    smtpPass: z.string().optional().nullable(),
    smtpSecure: z.boolean().default(false),
    fromEmail: z
      .string()
      .refine((val) => !val || emailRegex.test(val), {
        message: invalidEmailMessage,
      })
      .optional()
      .nullable()
      .or(z.literal("")),
    updateFrom: z.enum(UpdateSource).default(UpdateSource.DOCKER_HUB),
  });
}

type AppConfigValues = z.infer<ReturnType<typeof createAppConfigSchema>>;

interface AppSettingsFormProps {
  initialData: AdminAppConfigData;
}

export function AppSettingsForm({ initialData }: AppSettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const updateAppConfigMutation = useUpdateAppConfig();

  const appConfigSchema = createAppConfigSchema(
    tran("admin.app_config.msg.invalid_email_format")
  );

  const form = useForm<AppConfigValues>({
    resolver: zodResolver(appConfigSchema) as any,
    defaultValues: {
      smtpHost: initialData.smtpHost || "",
      smtpPort: initialData.smtpPort || 587,
      smtpUser: initialData.smtpUser || "",
      smtpPass: initialData.smtpPass || "",
      smtpSecure: !!initialData.smtpSecure,
      fromEmail: initialData.fromEmail || "",
      updateFrom: initialData.updateFrom || UpdateSource.DOCKER_HUB,
    },
  });

  const { reset } = form;

  useEffect(() => {
    reset({
      smtpHost: initialData.smtpHost || "",
      smtpPort: initialData.smtpPort || 587,
      smtpUser: initialData.smtpUser || "",
      smtpPass: initialData.smtpPass || "",
      smtpSecure: !!initialData.smtpSecure,
      fromEmail: initialData.fromEmail || "",
      updateFrom: initialData.updateFrom || UpdateSource.DOCKER_HUB,
    });
  }, [reset, initialData]);

  const onSubmit = async (data: AppConfigValues) => {
    setLoading(true);
    try {
      await updateAppConfigMutation.mutateAsync(data as any);
      toast.success(tran("admin.app_config.msg.settings_updated_success"));
    } catch (error: any) {
      toast.error(
        error.message || tran("admin.app_config.msg.settings_update_failed")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-6">
      <Accordion
        defaultValue={[tran("admin.app_config.email_server")]}
        multiple={false}
        className="space-y-4"
      >
        <ConfigSection
          title={tran("admin.app_config.email_server")}
          description="SMTP credentials for outbound emails"
          icon={<Mail className="size-4" strokeWidth={1.5} />}
          iconClass="bg-primary/10 text-primary border-primary/20"
        >
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              {tran("admin.app_config.support_email")}
            </Label>
            <Input
              {...form.register("fromEmail")}
              className="h-10 rounded-lg border-border/80 bg-background text-sm"
              placeholder="App <noreply@example.com>"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2 space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                {tran("admin.app_config.host")}
              </Label>
              <Input
                {...form.register("smtpHost")}
                className="h-10 rounded-lg border-border/80 bg-background text-sm"
                placeholder="smtp.example.com"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                {tran("admin.app_config.port")}
              </Label>
              <Input
                type="number"
                {...form.register("smtpPort")}
                className="h-10 rounded-lg border-border/80 bg-background text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                {tran("admin.app_config.user")}
              </Label>
              <Input
                {...form.register("smtpUser")}
                className="h-10 rounded-lg border-border/80 bg-background text-sm"
                placeholder="user@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                {tran("admin.app_config.password")}
              </Label>
              <Input
                type="password"
                {...form.register("smtpPass")}
                className="h-10 rounded-lg border-border/80 bg-background text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <label
            htmlFor="smtpSecure"
            className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/30 p-4 cursor-pointer hover:bg-muted/50 transition-colors duration-150"
          >
            <Checkbox
              id="smtpSecure"
              checked={form.watch("smtpSecure")}
              onCheckedChange={(checked) => form.setValue("smtpSecure", !!checked)}
              className="mt-0.5"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-foreground">
                {tran("admin.app_config.secure_connection")}
              </span>
              <span className="block text-xs text-muted-foreground">
                {tran("admin.app_config.secure_connection_desc")}
              </span>
            </span>
          </label>

          <SendMail form={form} />
        </ConfigSection>

        <ConfigSection
          value="system_updates"
          title="System updates"
          description="Choose where new releases are checked"
          icon={<RefreshCw className="size-4" strokeWidth={1.5} />}
          iconClass="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20"
        >
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Update source
            </Label>
            <Select
              items={UPDATE_SOURCE_OPTIONS}
              value={form.watch("updateFrom")}
              onValueChange={(val) => {
                if (val) {
                  form.setValue("updateFrom", val as UpdateSource, {
                    shouldDirty: true,
                  });
                }
              }}
            >
              <SelectTrigger className="h-10 w-full sm:w-72 rounded-lg border-border/80 bg-background text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/80 shadow-md">
                {UPDATE_SOURCE_OPTIONS.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="rounded-lg text-sm"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Checks Docker Hub tags or the GitHub repository package.json version
            </p>
          </div>
        </ConfigSection>
      </Accordion>

      {/* Sticky action bar keeps Save accessible above the mobile keyboard */}
      <div className="sticky bottom-0 z-10 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-background/95 border-t border-border/70 flex items-center justify-end gap-2">
        <Button
          type="submit"
          disabled={loading}
          className="h-9 rounded-lg px-4 text-sm font-medium gap-2 cursor-pointer transition-colors duration-150"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="size-4" strokeWidth={1.5} />
              <span>Save settings</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

function ConfigSection({
  value,
  title,
  description,
  icon,
  iconClass,
  children,
}: {
  value?: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  iconClass: string;
  children: React.ReactNode;
}) {
  return (
    <AccordionItem
      value={value ?? title}
      className="rounded-xl border border-border/70 bg-card px-5 not-last:border-b"
    >
      <AccordionTrigger className="hover:no-underline py-4 items-center gap-4 cursor-pointer">
        <div className="flex items-center gap-3 text-left">
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-lg border ${iconClass}`}
          >
            {icon}
          </span>
          <div className="space-y-0.5">
            <h2 className="text-sm font-medium text-foreground">{title}</h2>
            <p className="text-xs text-muted-foreground font-normal">
              {description}
            </p>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pt-2 pb-5 space-y-5 border-t border-border/60">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}
