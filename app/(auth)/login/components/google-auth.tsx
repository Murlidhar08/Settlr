"use client"

import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/lib/auth/auth-client";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function GoogleAuth({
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
    const [googleLoading, setGoogleLoading] = useState(false);
    const handleGoogle = async () => {
        setLoading(true);
        setGoogleLoading(true);
        try {
            await signInWithGoogle(callbackUrl);
        } catch (err) {
            console.error(err);
            setGoogleLoading(false);
            setLoading(false);
        }
    };

    return (
        <Button
            onClick={handleGoogle}
            variant="outline"
            tabIndex={5}
            disabled={loading || googleLoading}
            className="relative rounded-lg h-11 px-4 flex items-center justify-center gap-2 border-border/80 transition-colors duration-150 active:scale-[0.98] cursor-pointer"
        >
            {googleLoading ? (
                <Loader2 className="size-4 animate-spin text-primary" />
            ) : (
                <Image src="/images/social/google.svg" alt="Google" width={16} height={16} className="size-4 object-contain aspect-square" />
            )}
            <span className="text-sm font-medium">{googleLoading ? "Connecting..." : "Google"}</span>
            {lastLogin === "google" && !googleLoading && (
                <span className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-md bg-background border border-primary/30 text-primary text-xs font-medium leading-none">
                    Last used
                </span>
            )}
        </Button>
    )
}