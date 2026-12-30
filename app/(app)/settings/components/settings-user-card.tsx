"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { getFileUrl } from "@/lib/utils";

interface SettingsUserCardProps {
  sessionUser?: {
    id?: string;
    name?: string | null;
    email?: string | null;
    username?: string | null;
    image?: string | null;
  } | null;
}

export function SettingsUserCard({ sessionUser }: SettingsUserCardProps) {
  return (
    <Link
      href={"/settings/profile" as any}
      className="flex items-center gap-4 p-5 rounded-xl bg-card border border-border/70 shadow-xs hover:bg-muted/30 hover:border-primary/30 transition-[background-color,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Avatar className="size-12 border border-border/70 shrink-0">
        <AvatarImage
          src={getFileUrl(sessionUser?.image)}
          alt={sessionUser?.name ?? "User avatar"}
          className="object-cover"
        />
        <AvatarFallback className="p-0 overflow-hidden bg-transparent">
          <WinkfoldAvatar name={sessionUser?.name || sessionUser?.email} />
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0 space-y-0.5">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-base font-medium text-foreground truncate">
            {sessionUser?.name ?? "Unknown"}
          </p>
          {sessionUser?.username && (
            <span className="font-mono text-xs text-muted-foreground">
              @{sessionUser.username}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground truncate">
          {sessionUser?.email ?? "Unknown"}
        </p>
      </div>

      <ChevronRight
        className="size-4 text-muted-foreground shrink-0"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </Link>
  );
}
