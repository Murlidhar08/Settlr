import { Button } from "@/components/ui/button";
import { tran } from "@/lib/languages/i18n";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";

export function Restricted() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-5 min-h-[60dvh]">
      <div className="flex size-12 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400">
        <ShieldAlert className="size-6" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <div className="space-y-1.5 max-w-sm">
        <h1 className="text-xl font-medium text-foreground">
          {tran("admin.access_restricted")}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {tran("admin.restricted_description")}
        </p>
      </div>
      <Link href="/dashboard">
        <Button className="h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer">
          {tran("admin.return_to_dashboard")}
        </Button>
      </Link>
    </div>
  );
}
