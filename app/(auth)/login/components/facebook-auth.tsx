"use client"

import { Button } from "@/components/ui/button";
import { signInWithFacebook } from "@/lib/auth/auth-client";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function FacebookAuth({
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
    const [facebookLoading, setFacebookLoading] = useState(false);

    const handleFacebookLogin = async () => {
        setLoading(true);
        setFacebookLoading(true)
        try {
            await signInWithFacebook(callbackUrl);
        } catch (err) {
            console.error(err);
            setFacebookLoading(false)
            setLoading(false);
        }
    }

    return (
        <Button
            onClick={handleFacebookLogin}
            variant="outline"
            tabIndex={7}
            disabled={loading}
            className="relative rounded-lg h-11 px-4 flex items-center justify-center gap-2 border-border/80 transition-colors duration-150 active:scale-[0.98] cursor-pointer"
        >
            {facebookLoading ? (
                <Loader2 className="size-4 animate-spin text-primary" />
            ) : (
                <Image src="/images/social/facebook.svg" alt="Facebook" width={16} height={16} className="size-4 object-contain aspect-square" />
            )}
            <span className="text-sm font-medium">{facebookLoading ? "Connecting..." : "Facebook"}</span>
            {lastLogin === "facebook" && !facebookLoading && (
                <span className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-md bg-background border border-primary/30 text-primary text-xs font-medium leading-none">
                    Last used
                </span>
            )}
        </Button>
    )
}