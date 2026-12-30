"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { ROLES } from "@/lib/utils";
import {
  formatCompactTimeAgo,
  formatDateDifferenceToNow,
} from "@/lib/utils/formatters";
import type { RecentSession } from "@/types/admin-dashboard";
import { Laptop, LogOut, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";

interface ActiveSessionsCardProps {
  sessions: RecentSession[];
  onRevokeSession: (sessionId: string, userName: string) => void;
  isRevokingSession: boolean;
  currentSessionId?: string;
}

function parseDevice(userAgent?: string | null) {
  if (!userAgent) return { device: "Unknown device", isMobile: false };
  const ua = userAgent.toLowerCase();

  let browser = "Browser";
  if (ua.includes("firefox")) browser = "Firefox";
  else if (ua.includes("edg")) browser = "Edge";
  else if (ua.includes("chrome")) browser = "Chrome";
  else if (ua.includes("safari")) browser = "Safari";

  let os = "Device";
  const isMobile =
    ua.includes("mobile") || ua.includes("android") || ua.includes("iphone");

  if (ua.includes("win")) os = "Windows";
  else if (ua.includes("mac")) os = "macOS";
  else if (ua.includes("linux")) os = "Linux";
  else if (ua.includes("android")) os = "Android";
  else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS";

  return { device: `${browser} on ${os}`, isMobile };
}

export function ActiveSessionsCard({
  sessions,
  onRevokeSession,
  isRevokingSession,
  currentSessionId,
}: ActiveSessionsCardProps) {
  const router = useRouter();

  return (
    <section
      aria-labelledby="active-sessions-heading"
      className="rounded-xl border border-border/70 bg-card shadow-xs overflow-hidden flex flex-col"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
        <div className="flex items-center gap-2">
          <h2
            id="active-sessions-heading"
            className="text-base font-medium text-foreground"
          >
            Active sessions
          </h2>
          <span className="font-mono text-xs tabular-nums text-sky-700 dark:text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-md">
            {sessions.length}
          </span>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          No active sessions
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {sessions.map((session) => {
            const { device, isMobile } = parseDevice(session.userAgent);
            const isCurrentSession = Boolean(
              (currentSessionId && session.id === currentSessionId) ||
                session.isCurrent
            );
            const DeviceIcon = isMobile ? Smartphone : Laptop;

            return (
              <div
                key={session.id}
                role="button"
                tabIndex={0}
                onClick={() => router.push(`/admin/user/${session.userId}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(`/admin/user/${session.userId}`);
                  }
                }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="size-9 rounded-full border border-border/70 shrink-0">
                    {session.userImage && (
                      <AvatarImage
                        src={session.userImage}
                        alt={session.userName}
                        className="object-cover aspect-square rounded-full"
                      />
                    )}
                    <AvatarFallback className="p-0 overflow-hidden bg-transparent rounded-full">
                      <WinkfoldAvatar name={session.userName || session.userId} />
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">
                        {session.userName}
                      </span>
                      {session.userRole !== ROLES.USER && (
                        <span className="font-mono text-xs text-primary shrink-0">
                          {session.userRole}
                        </span>
                      )}
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground truncate">
                      <DeviceIcon className="size-3.5 shrink-0" strokeWidth={1.5} />
                      <span>{device}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span
                    title={`Started ${formatDateDifferenceToNow(session.createdAt)} · Expires ${formatDateDifferenceToNow(session.expiresAt)}`}
                    className="font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {formatCompactTimeAgo(session.createdAt)}
                  </span>

                  {isCurrentSession ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                      />
                      Current
                    </span>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRevokeSession(session.id, session.userName);
                      }}
                      disabled={isRevokingSession}
                      className="h-8 px-2.5 text-xs font-medium border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive rounded-lg gap-1.5 cursor-pointer transition-colors duration-150"
                    >
                      <LogOut className="size-3.5" strokeWidth={1.5} />
                      {isRevokingSession ? "Revoking..." : "Revoke"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
