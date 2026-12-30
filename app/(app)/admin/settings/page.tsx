"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useAppConfig } from "@/tanstacks/admin";
import { AppSettingsForm } from "./components/app-settings-form";

export default function AdminSettingsPage() {
  const { data: config, isLoading } = useAppConfig();

  if (isLoading) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-6 pb-8">
        <div className="space-y-2 border-b border-border/70 pb-5">
          <Skeleton className="h-8 w-44 rounded-md" />
          <Skeleton className="h-4 w-64 rounded-md" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (!config) return null;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-8">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="text-3xl leading-[1.15] font-medium text-foreground">
          App settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure outbound email and update sources
        </p>
      </header>

      <AppSettingsForm initialData={config} />
    </div>
  );
}
