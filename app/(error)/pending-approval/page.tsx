"use client";

import { motion } from "framer-motion";
import { Clock, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { itemVariants } from "@/lib/animations";
import { authClient } from "@/lib/auth/auth-client";
import { ERROR_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { UserStatus } from "@/lib/generated/prisma/enums";

export default function PendingApprovalPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const copy = ERROR_PAGES_COPY.pendingApproval;

    useEffect(() => {
        authClient.getSession().then((session) => {
            if (!session.data) {
                router.push("/login");
                return;
            }
            const user = session.data.user;
            if (!user.banned && user.status === UserStatus.approved) {
                router.push("/dashboard");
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
            icon={<Clock size={56} className="text-white relative z-10 stroke-[1.5]" />}
            footer="Account Activation Pending Review"
        >
            {/* CENTER AREA */}
            <div className="flex flex-col justify-center max-w-md mx-auto w-full py-8 lg:py-0">
                <motion.div variants={itemVariants} className="mb-6 text-center lg:text-left">
                    <div className="size-14 bg-amber-500/12 border border-amber-500/20 rounded-xl flex items-center justify-center mb-5 mx-auto lg:mx-0">
                        <Clock className="size-7 text-amber-600 dark:text-amber-400" />
                    </div>
                    <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold mb-1.5">
                        Awaiting approval
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        Your account is waiting for administrator review. Access will open once approved.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants}>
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
