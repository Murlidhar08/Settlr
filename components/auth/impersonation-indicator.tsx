"use client"

import { authClient } from "@/lib/auth/auth-client"
import { ShieldAlert, UserX } from "lucide-react"
import { BetterAuthActionButton } from "./better-auth-action-button"

export function ImpersonationIndicator() {
    const { data: session } = authClient.useSession()

    if (session?.session.impersonatedBy == null) return null

    return (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 fade-in duration-200 w-[calc(100%-2rem)] sm:w-auto max-w-md">
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-card border border-amber-500/35 shadow-md">
                <div className="size-9 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <ShieldAlert className="size-4" />
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                    <span className="font-semibold text-foreground text-sm leading-tight truncate">
                        Impersonating
                    </span>
                    <span className="text-xs text-muted-foreground leading-tight truncate mt-0.5">
                        Viewing as {session?.user.name}
                    </span>
                </div>
                <div className="pl-3 border-l border-border/70 shrink-0">
                    <BetterAuthActionButton
                        action={async () =>
                            await authClient.admin.stopImpersonating(undefined, {
                                onSuccess: () => {
                                    window.location.replace("/admin");
                                },
                            })
                        }
                        variant="destructive"
                        size="sm"
                        className="rounded-lg h-9 px-3 text-xs font-medium transition-colors duration-150 active:scale-[0.98]"
                        successMessage="Stopped impersonation"
                    >
                        <UserX className="size-3.5 sm:mr-1.5" />
                        <span className="hidden sm:inline">Stop</span>
                    </BetterAuthActionButton>
                </div>
            </div>
        </div>
    )
}
