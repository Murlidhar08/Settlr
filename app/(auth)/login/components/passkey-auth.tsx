"use client"

import { Button } from "@/components/ui/button";
import { authClient, onIdentityChange } from "@/lib/auth/auth-client";
import { Fingerprint, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "@/lib/utils/toast";

export default function PasskeyAuth({
    lastLogin,
    loading,
    setLoading,
    callbackUrl = "/dashboard",
}: {
    lastLogin: string;
    loading: boolean;
    setLoading: (loading: boolean) => void;
    callbackUrl?: string;
}) {
    const [passkeyLoading, setPasskeyLoading] = useState(false);

    const handlePasskeySignIn = async () => {
        setLoading(true);
        setPasskeyLoading(true);

        try {
            const { data, error } = await authClient.signIn.passkey();
            if (error) {
                toast.error(error.message || "Passkey authentication failed");
                setLoading(false);
                setPasskeyLoading(false);
            } else if ((data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect) {
                // Better Auth twoFactorClient handles navigation to /two-factor
                return;
            } else {
                onIdentityChange();
                window.location.assign(callbackUrl);
            }
        } catch (err) {
            toast.error("An unexpected error occurred during passkey sign in");
            console.error(err);
            setLoading(false);
            setPasskeyLoading(false);
        }
    };

    return (
        <Button
            type="button"
            variant="outline"
            tabIndex={4}
            onClick={handlePasskeySignIn}
            disabled={loading}
            className="relative rounded-lg h-11 w-full text-sm font-medium border-border/80 transition-colors duration-150 active:scale-[0.98] cursor-pointer gap-2"
        >
            {passkeyLoading ? (
                <span className="flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin text-primary" />
                    Signing in...
                </span>
            ) : (
                <>
                    <Fingerprint className="size-4 text-primary" />
                    <span>Sign in with passkey</span>
                </>
            )}
            {lastLogin === "passkey" && !passkeyLoading && (
                <span className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-md bg-background border border-primary/30 text-primary text-xs font-medium leading-none">
                    Last used
                </span>
            )}
        </Button>
    )
}