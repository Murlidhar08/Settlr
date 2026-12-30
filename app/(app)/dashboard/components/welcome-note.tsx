"use client"

import { tran } from "@/lib/languages/i18n";

export default function WelcomeNote({ firstName }: { firstName: string }) {
  return (
    <div className="space-y-1">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
        {tran("title.dashboard")}
      </h1>
      <p className="text-sm text-muted-foreground">
        {firstName} — {tran("dashboard.subtitle")}
      </p>
    </div>
  );
}
