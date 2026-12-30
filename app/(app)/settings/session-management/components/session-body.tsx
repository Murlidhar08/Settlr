"use client";

import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { authClient } from "@/lib/auth/auth-client";
import { tran } from "@/lib/languages/i18n";
import { formatUserDate, formatUserTime } from "@/utility/date-time-fn";
import { Session } from "better-auth";
import { Monitor, Smartphone, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface SessionModalBodyProps {
  sessions: Session[];
  currentSessionToken?: string;
  onUpdate?: () => void;
}

export function SessionModalBody({
  sessions,
  currentSessionToken,
  onUpdate,
}: SessionModalBodyProps) {
  const router = useRouter();

  const currentSession = sessions?.find((s) => s.token === currentSessionToken);
  const otherSessions = sessions?.filter((s) => s.token !== currentSessionToken);

  function revokeOtherSessions() {
    return authClient.revokeOtherSessions(undefined, {
      onSuccess: () => {
        router.refresh();
        onUpdate?.();
      },
    });
  }

  return (
    <div className="space-y-6">
      {currentSession && (
        <section className="space-y-2">
          <h2 className="text-xs font-medium text-muted-foreground px-1">
            {tran("session.currently_active")}
          </h2>
          <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
            <SessionCard session={currentSession} isCurrentSession />
          </div>
        </section>
      )}

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-4 px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-medium text-muted-foreground">
              {tran("session.other_devices")}
            </h2>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {otherSessions.length}
            </span>
          </div>

          {otherSessions.length > 0 && (
            <BetterAuthActionButton
              size="sm"
              variant="outline"
              className="h-8 rounded-lg px-3 text-xs font-medium border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors duration-150 cursor-pointer"
              action={revokeOtherSessions}
            >
              {tran("session.revoke_all")}
            </BetterAuthActionButton>
          )}
        </div>

        {otherSessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 px-6 py-8 text-center">
            <p className="text-sm text-muted-foreground">
              {tran("session.no_other_sessions")}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
            {otherSessions.map((session) => (
              <SessionCard key={session.id} session={session} onUpdate={onUpdate} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SessionCard({
  session,
  onUpdate,
  isCurrentSession = false,
}: {
  session: Session;
  onUpdate?: () => void;
  isCurrentSession?: boolean;
}) {
  const router = useRouter();
  const ua = session.userAgent
    ? (() => {
        const lowerUA = session.userAgent.toLowerCase();
        const isMobile = /mobile|iphone|ipad|android|blackberry|opera mini|iemobile/i.test(
          lowerUA
        );
        const isTablet = /tablet|ipad|playbook|silk/i.test(lowerUA);

        let browser = "Web browser";
        if (lowerUA.includes("firefox")) browser = "Firefox";
        else if (lowerUA.includes("opr") || lowerUA.includes("opera")) browser = "Opera";
        else if (lowerUA.includes("edg")) browser = "Edge";
        else if (lowerUA.includes("chrome")) browser = "Chrome";
        else if (lowerUA.includes("safari")) browser = "Safari";

        let os = "Unknown OS";
        if (lowerUA.includes("win")) os = "Windows";
        else if (lowerUA.includes("mac")) os = "macOS";
        else if (lowerUA.includes("linux")) os = "Linux";
        else if (lowerUA.includes("android")) os = "Android";
        else if (lowerUA.includes("iphone") || lowerUA.includes("ipad")) os = "iOS";

        return {
          device: { type: isTablet ? "tablet" : isMobile ? "mobile" : "desktop" },
          browser: { name: browser },
          os: { name: os },
        };
      })()
    : null;

  const isTouch = ua?.device.type === "mobile" || ua?.device.type === "tablet";
  const DeviceIcon = isTouch ? Smartphone : Monitor;
  const label = ua ? `${ua.browser.name} on ${ua.os.name}` : "Unknown browser";

  function revokeSession() {
    return authClient.revokeSession(
      { token: session.token },
      {
        onSuccess: () => {
          router.refresh();
          onUpdate?.();
        },
      }
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-muted/30 transition-colors duration-150">
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-9 rounded-lg border border-border/70 bg-muted/40 text-muted-foreground flex items-center justify-center shrink-0">
          <DeviceIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </div>

        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-medium text-foreground truncate">{label}</p>
            {isCurrentSession && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 shrink-0">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                />
                {tran("session.current")}
              </span>
            )}
          </div>
          <p className="font-mono text-xs tabular-nums text-muted-foreground truncate">
            {tran("session.session_started", {
              date: formatUserDate(session.createdAt),
            })}{" "}
            · {formatUserTime(session.createdAt)}
          </p>
        </div>
      </div>

      {!isCurrentSession && (
        <BetterAuthActionButton
          size="icon"
          variant="ghost"
          aria-label="Revoke session"
          className="size-9 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors duration-150 shrink-0 cursor-pointer"
          action={revokeSession}
          successMessage={tran("session.msg.session_revoked")}
        >
          <Trash2 className="size-4" strokeWidth={1.5} />
        </BetterAuthActionButton>
      )}
    </div>
  );
}
