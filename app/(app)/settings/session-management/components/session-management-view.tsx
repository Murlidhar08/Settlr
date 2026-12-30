"use client";

import { useSession } from "@/lib/auth/auth-client";
import { useListSessions } from "@/tanstacks/settings";
import { SessionModalBody } from "./session-body";
import { SessionSkeleton } from "./session-skeleton";

export function SessionManagementView() {
  const { data: session, isPending: isSessionPending } = useSession();
  const {
    data: sessionsList = [],
    isLoading: isListLoading,
    refetch,
  } = useListSessions();

  if (isSessionPending || isListLoading) {
    return <SessionSkeleton />;
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 pb-8">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
          Active sessions
        </h1>
        <p className="text-sm text-muted-foreground">
          Review and revoke devices currently signed into your account
        </p>
      </header>

      <SessionModalBody
        sessions={sessionsList as any}
        currentSessionToken={session?.session.token}
        onUpdate={refetch}
      />
    </div>
  );
}
