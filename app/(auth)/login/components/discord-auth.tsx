"use client"

import { Button } from "@/components/ui/button";
import { signInWithDiscord } from "@/lib/auth/auth-client";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function DiscordAuth({
    lastLogin,
    loading,
    setLoading,
    callbackUrl,
}: {
    lastLogin: string;
    loading: boolean;
    setLoading: (loading: boolean) => void;
    callbackUrl?: string;
}) {
    const [discordLoading, setDiscordLoading] = useState(false);

    const handleDiscordLogin = async () => {
        setLoading(true);
        setDiscordLoading(true)
        try {
            await signInWithDiscord(callbackUrl);
        } catch (err) {
            console.error(err);
            setDiscordLoading(false)
            setLoading(false);
        }
    }

    return (
        <Button
            onClick={handleDiscordLogin}
            variant="outline"
            tabIndex={6}
            disabled={loading}
            className="relative rounded-lg h-11 px-4 flex items-center justify-center gap-2 border-border/80 transition-colors duration-150 active:scale-[0.98] cursor-pointer"
        >
            {discordLoading ? (
                <Loader2 className="size-4 animate-spin text-primary" />
            ) : (
                <Image src="/images/social/discord.svg" alt="Discord" width={16} height={16} className="size-4 object-contain aspect-square" />
            )}
            <span className="text-sm font-medium">{discordLoading ? "Connecting..." : "Discord"}</span>
            {lastLogin === "discord" && !discordLoading && (
                <span className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-md bg-background border border-primary/30 text-primary text-xs font-medium leading-none">
                    Last used
                </span>
            )}
        </Button>
    )
}