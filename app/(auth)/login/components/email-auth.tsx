"use client"

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function EmailAuth({ lastLogin, loading }: { lastLogin: string, loading: boolean }) {
    return (
        <Button
            type="submit"
            tabIndex={3}
            disabled={loading}
            className="relative rounded-lg h-11 w-full text-sm font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer"
        >
            {loading ? (
                <span className="flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    Signing in...
                </span>
            ) : "Sign in"}

            {lastLogin === "email" && !loading && (
                <span className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-md bg-background border border-primary/30 text-primary text-xs font-medium leading-none">
                    Last used
                </span>
            )}
        </Button>
    )
}