"use client";

import { motion } from "framer-motion";
import { AlertTriangle, LogOut, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { itemVariants } from "@/lib/animations";
import { authClient } from "@/lib/auth/auth-client";
import { ERROR_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { DEFAULT_CONFIG } from "@/lib/config/repo";
import { UserStatus } from "@/lib/generated/prisma/enums";

export default function AccountSuspendedPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const copy = ERROR_PAGES_COPY.suspended;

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
            colorTheme="amber"
            icon={<AlertTriangle size={56} className="text-white relative z-10 stroke-[1.5]" />}
            footer="Administrative Access Control"
        >
            {/* CENTER AREA */}
            <div className="flex flex-col justify-center max-w-md mx-auto w-full py-8 lg:py-0">
                <motion.div variants={itemVariants} className="mb-6 text-center lg:text-left">
                    <div className="size-14 bg-amber-500/12 border border-amber-500/20 rounded-xl flex items-center justify-center mb-5 mx-auto lg:mx-0">
                        <AlertTriangle className="size-7 text-amber-600 dark:text-amber-400" />
                    </div>
                    <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold mb-1.5">
                        Account suspended
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        Your access is temporarily suspended. Contact support for details.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-2.5">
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
                </motion.div>
            </div>
        </AuthCenterLayout>
    );
}
