"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { tran } from "@/lib/languages/i18n";
import { getFileUrl } from "@/lib/utils";

interface DangerAccountCardProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string | null;
  } | null;
}

export function DangerAccountCard({ user }: DangerAccountCardProps) {
  if (!user) return null;

  const userName = user.name || "User";
  const userEmail = user.email || "";
  const userRole = user.role || "user";

  return (
    <section className="rounded-xl bg-card border border-border/70 px-5 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="size-10 border border-border/70 shrink-0">
            <AvatarImage
              src={getFileUrl(user.image)}
              alt={userName}
              className="object-cover"
            />
            <AvatarFallback className="p-0 overflow-hidden bg-transparent">
              <WinkfoldAvatar name={userName || userEmail} />
            </AvatarFallback>
          </Avatar>

          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-foreground truncate">
                {userName}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {userRole}
              </span>
            </div>
            <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 shrink-0">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-rose-600 dark:bg-rose-400"
          />
          {tran("danger.current_account")}
        </span>
      </div>
    </section>
  );
}
