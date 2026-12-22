"use client";

import { FooterButtons } from "@/components/footer-buttons";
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
import { useUpdateAppConfig } from "@/tanstacks/admin";
import { UPDATE_SOURCE_OPTIONS, type AdminAppConfigData } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Mail, PenLine, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "@/lib/utils/toast";
import * as z from "zod";
import { SendMail } from "./send-mail";

function createAppConfigSchema(invalidEmailMessage: string) {
    return z.object({
        smtpHost: z.string().optional().nullable(),
        smtpPort: z.coerce.number().int().optional().nullable(),
        smtpUser: z.string().optional().nullable(),
        smtpPass: z.string().optional().nullable(),
        smtpSecure: z.boolean().default(false),
        fromEmail: z.string().refine((val) => !val || emailRegex.test(val), {
            message: invalidEmailMessage,
        }).optional().nullable().or(z.literal("")),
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
            toast.error(error.message || tran("admin.app_config.msg.settings_update_failed"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-10">
            <Accordion
                defaultValue={[tran("admin.app_config.email_server")]}
                multiple={false}
                className="space-y-4"
            >
                {/* Email Server Card */}
                <ConfigCard
                    title={tran("admin.app_config.email_server")}
                    description={tran("admin.app_config.email_server_desc")}
                    icon={<Mail className="w-5 h-5" />}
                >
                <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest opacity-50 ml-1">{tran("admin.app_config.support_email")}</Label>
                    <Input
                        {...form.register("fromEmail")}
                        className="h-12 rounded-2xl border-none bg-muted/40 shadow-inner focus-visible:ring-primary/20 transition-all font-bold"
                        placeholder="App <noreply@example.com>"
                    />
                </div>
                <div className="grid gap-6 sm:grid-cols-3">
                    <div className="sm:col-span-2 space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest opacity-50 ml-1">{tran("admin.app_config.host")}</Label>
                        <Input
                            {...form.register("smtpHost")}
                            className="h-12 rounded-2xl border-none bg-muted/40 shadow-inner focus-visible:ring-primary/20 transition-all font-bold"
                            placeholder="smtp.example.com"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest opacity-50 ml-1">{tran("admin.app_config.port")}</Label>
                        <Input
                            type="number"
                            {...form.register("smtpPort")}
                            className="h-12 rounded-2xl border-none bg-muted/40 shadow-inner focus-visible:ring-primary/20 transition-all font-bold"
                        />
                    </div>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest opacity-50 ml-1">{tran("admin.app_config.user")}</Label>
                        <Input
                            {...form.register("smtpUser")}
                            className="h-12 rounded-2xl border-none bg-muted/40 shadow-inner focus-visible:ring-primary/20 transition-all font-bold"
                            placeholder="example@gmail.com"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest opacity-50 ml-1">{tran("admin.app_config.password")}</Label>
                        <Input
                            type="password"
                            {...form.register("smtpPass")}
                            className="h-12 rounded-2xl border-none bg-muted/40 shadow-inner focus-visible:ring-primary/20 transition-all font-bold"
                            placeholder="******"
                        />
                    </div>
                </div>
                <div className="flex items-center space-x-3 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                    <Checkbox
                        id="smtpSecure"
                        checked={form.watch("smtpSecure")}
                        onCheckedChange={(checked) => form.setValue("smtpSecure", !!checked)}
                        className="rounded-lg h-6 w-6 border-primary/20 data-[state=checked]:bg-primary"
                    />
                    <div className="grid gap-1">
                        <Label htmlFor="smtpSecure" className="text-sm font-black">{tran("admin.app_config.secure_connection")}</Label>
                        <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest italic">{tran("admin.app_config.secure_connection_desc")}</p>
                    </div>
                </div>

                {/* Test Email Section */}
                <SendMail form={form} />
                </ConfigCard>

                {/* System Updates Card */}
                <ConfigCard
                    value="system_updates"
                    title="System Updates"
                    description="Choose where the application checks for newer releases."
                    icon={<RefreshCw className="w-5 h-5" />}
                >
                    <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest opacity-50 ml-1">
                            Update From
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
                            <SelectTrigger className="h-12 w-full sm:w-80 rounded-2xl border-none bg-muted/40 shadow-inner focus-visible:ring-primary/20 transition-all font-bold px-4">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl shadow-xl">
                                {UPDATE_SOURCE_OPTIONS.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                        className="rounded-lg font-medium"
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <p className="text-[11px] font-medium text-muted-foreground ml-1">
                            Checks either published Docker Hub image tags or the remote GitHub repository&apos;s package.json version.
                        </p>
                    </div>
                </ConfigCard>
            </Accordion>

            <FooterButtons bottomSpace={true}>
                <Button
                    type="submit"
                    disabled={loading}
                    className="h-14 w-14 md:w-auto md:px-12 rounded-full md:gap-3 font-semibold uppercase bg-primary text-white shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 p-0 md:py-2"
                >
                    <PenLine className="size-5 md:size-6" />
                    <span className="hidden md:block text-center font-black tracking-[0.2em] text-sm">
                        {loading ? tran("admin.app_config.msg.saving_settings") : tran("admin.app_config.sync_config_button")}
                    </span>
                </Button>
            </FooterButtons>
        </form>
    );
}

function ConfigCard({ value, title, description, icon, children, hidden = false }: {
    value?: string;
    title: string;
    description: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    hidden?: boolean;
}) {
    if (hidden) return null;
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group relative bg-card transition-all"
        >
            <AccordionItem
                value={value ?? title}
                className="border border-border/50 rounded-2xl px-5 sm:px-6 not-last:border-b"
            >
                <AccordionTrigger className="hover:no-underline py-5 items-center gap-4 cursor-pointer">
                    <div className="flex items-center gap-4 text-left">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 transition-transform group-hover:rotate-12">
                            {icon}
                        </div>
                        <div>
                            <h3 className="text-xl font-black tracking-tight">{title}</h3>
                            <p className="text-sm font-bold text-muted-foreground/60">{description}</p>
                        </div>
                    </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-6 space-y-6">
                    {children}
                </AccordionContent>
            </AccordionItem>
        </motion.div>
    );
}
