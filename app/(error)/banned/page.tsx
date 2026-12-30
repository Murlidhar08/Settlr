"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Mail, ShieldAlert } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { LoadingScreen } from "@/components/loading-screen";
import { itemVariants } from "@/lib/animations";
import { authClient } from "@/lib/auth/auth-client";
import { ERROR_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { DEFAULT_CONFIG } from "@/lib/config/repo";
import { UserStatus } from "@/lib/generated/prisma/enums";

function BannedAccountContent() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const searchParams = useSearchParams();
    const reason = searchParams.get("reason");
    const copy = ERROR_PAGES_COPY.banned;

    useEffect(() => {
        authClient.getSession().then((session) => {
            if (!session.data) {
                router.replace("/login");
                return;
            }
            const user = session.data.user;
            if (!user.banned && user.status === UserStatus.approved) {
                router.replace("/dashboard");
            }
        });
    }, [router]);

    const handleSignOut = async () => {
        if (loading) return;

        setLoading(true);
        try {
            await authClient.signOut();
            router.push("/login");
        } catch (err) {
            console.error("Sign out failed:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthCenterLayout
            labelsList={copy}
            colorTheme="destructive"
            icon={<ShieldAlert size={56} className="text-white relative z-10 stroke-[1.5]" />}
            footer="Security & Terms of Service Enforcement"
        >
            {/* CENTER CONTENT */}
            <div className="flex flex-col justify-center max-w-md mx-auto w-full py-8 lg:py-0">
                <motion.div variants={itemVariants} className="mb-6 text-center lg:text-left">
                    <div className="size-14 bg-destructive/12 border border-destructive/20 rounded-xl flex items-center justify-center mb-5 mx-auto lg:mx-0">
                        <ShieldAlert className="size-7 text-destructive" />
                    </div>
                    <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold mb-1.5">
                        Account banned
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        Your account has been permanently banned for violating platform policies. Contact support if you think this is a mistake.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-5">
                    <AnimatePresence mode="wait">
                        {reason && (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="border-y border-destructive/25 py-3.5 text-sm text-destructive flex flex-col gap-1"
                            >
                                <span className="font-medium text-xs text-destructive/80">Reason</span>
                                <p className="leading-relaxed">{reason}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="space-y-2.5">
                        <a
                            href={`mailto:${DEFAULT_CONFIG.SUPPORT_EMAIL}`}
                            className="w-full h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm bg-muted/60 hover:bg-muted text-foreground border border-border/70 transition-colors duration-150"
                        >
                            <Mail className="size-4 text-muted-foreground" />
                            Contact support
                        </a>

                        <motion.button
                            onClick={handleSignOut}
                            disabled={loading}
                            whileTap={{ scale: loading ? 1 : 0.98 }}
                            className={`w-full h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm transition-opacity duration-150
                                ${loading
                                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                                    : "bg-foreground text-background hover:opacity-90 cursor-pointer"
                                }`}
                        >
                            <LogOut className="size-4" />
                            {loading ? "Redirecting..." : "Back to sign in"}
                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </AuthCenterLayout>
    );
}

export default function BannedAccountPage() {
    return (
        <Suspense fallback={<LoadingScreen />}>
            <BannedAccountContent />
        </Suspense>
    );
}
