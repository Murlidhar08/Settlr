"use client";

import { confirmDeleteAccountWithToken } from "@/actions/user.actions";
import AuthCenterLayout, { type AuthLayoutColorTheme } from "@/components/layout/auth-layout";
import { LoadingScreen } from "@/components/loading-screen";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { itemVariants } from "@/lib/animations";
import { AUTH_PAGES_COPY } from "@/lib/config/auth-error-copy";
import { tran } from "@/lib/languages/i18n";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Home, ShieldAlert, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useTransition } from "react";
import { toast } from "@/lib/utils/toast";

function ConfirmDeleteAccountContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const delLabels = AUTH_PAGES_COPY.confirmDeleteAccount;

    const [isPending, startTransition] = useTransition();
    const [deleted, setDeleted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token) {
            setError(tran("danger.invalid_token_desc"));
        }
    }, [token]);

    const handleConfirmDelete = () => {
        if (!token) return;
        startTransition(async () => {
            setError(null);
            const res = await confirmDeleteAccountWithToken(token);
            if (res.success) {
                setDeleted(true);
                toast.success(tran("danger.msg.account_deleted"));
            } else {
                setError(res.error || tran("danger.invalid_token_desc"));
                toast.error(res.error || tran("danger.invalid_token_desc"));
            }
        });
    };

    const heroCopy = deleted
        ? delLabels.hero.deleted
        : error
            ? delLabels.hero.expired
            : delLabels.hero.confirm;

    const heroIcon = deleted ? (
        <CheckCircle2 size={56} className="text-white relative z-10 transition-transform duration-200 group-hover:scale-105 stroke-[1.5]" />
    ) : error ? (
        <AlertTriangle size={56} className="text-white relative z-10 transition-transform duration-200 group-hover:scale-105 stroke-[1.5]" />
    ) : (
        <Trash2 size={56} className="text-white relative z-10 transition-transform duration-200 group-hover:scale-105 stroke-[1.5]" />
    );

    const theme: AuthLayoutColorTheme = deleted ? "emerald" : error ? "amber" : "destructive";

    return (
        <AuthCenterLayout
            hero={heroCopy}
            icon={heroIcon}
            colorTheme={theme}
            footer="Security & Account Privacy Verification"
        >
            <div className="flex flex-col justify-center max-w-md mx-auto w-full py-8 lg:py-0">
                {deleted ? (
                    /* SUCCESS STATE */
                    <motion.div variants={itemVariants} className="space-y-6 text-center lg:text-left">
                        <div className="size-14 bg-emerald-500/12 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mx-auto lg:mx-0">
                            <CheckCircle2 className="size-7" />
                        </div>

                        <div className="space-y-1.5">
                            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                                Account deleted
                            </h2>
                            <p className="text-muted-foreground text-sm leading-relaxed">
                                Your account and associated data have been permanently removed.
                            </p>
                        </div>

                        <div className="border-y border-emerald-500/25 py-3.5 text-sm text-emerald-700 dark:text-emerald-400 flex flex-col gap-1 text-left">
                            <span className="font-medium text-xs text-emerald-700/80 dark:text-emerald-400/80">
                                Data erased
                            </span>
                            <p className="leading-relaxed">
                                Profile information, sessions, documents, and records are gone permanently.
                            </p>
                        </div>

                        <div>
                            <motion.button
                                onClick={() => router.push("/")}
                                whileTap={{ scale: 0.98 }}
                                className="w-full h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm bg-foreground text-background hover:opacity-90 transition-opacity duration-150 cursor-pointer"
                            >
                                <Home className="size-4" />
                                Return home
                            </motion.button>
                        </div>
                    </motion.div>
                ) : error ? (
                    /* ERROR STATE */
                    <motion.div variants={itemVariants} className="space-y-6 text-center lg:text-left">
                        <div className="size-14 bg-amber-500/12 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mx-auto lg:mx-0">
                            <AlertTriangle className="size-7" />
                        </div>

                        <div className="space-y-1.5">
                            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                                Invalid link
                            </h2>
                            <p className="text-muted-foreground text-sm leading-relaxed">
                                {error}
                            </p>
                        </div>

                        <div>
                            <motion.button
                                onClick={() => router.push("/")}
                                whileTap={{ scale: 0.98 }}
                                className="w-full h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm bg-foreground text-background hover:opacity-90 transition-opacity duration-150 cursor-pointer"
                            >
                                <Home className="size-4" />
                                Return home
                            </motion.button>
                        </div>
                    </motion.div>
                ) : (
                    /* CONFIRMATION STATE */
                    <motion.div variants={itemVariants} className="space-y-6 text-center lg:text-left">
                        <div className="size-14 bg-destructive/12 border border-destructive/20 rounded-xl flex items-center justify-center mx-auto lg:mx-0">
                            <ShieldAlert className="size-7 text-destructive" />
                        </div>

                        <div className="space-y-1.5">
                            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                                Delete account?
                            </h2>
                            <p className="text-muted-foreground text-sm leading-relaxed">
                                This permanently removes your account and data and cannot be undone.
                            </p>
                        </div>

                        <div className="border-y border-destructive/25 py-3.5 text-sm text-destructive flex flex-col gap-1 text-left">
                            <span className="font-medium text-xs text-destructive/80">
                                Permanent action
                            </span>
                            <p className="leading-relaxed">
                                Your profile, sessions, documents, and settings will be deleted immediately.
                            </p>
                        </div>

                        <div className="space-y-2.5">
                            <motion.button
                                onClick={handleConfirmDelete}
                                disabled={isPending}
                                whileTap={{ scale: isPending ? 1 : 0.98 }}
                                className={`w-full h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm transition-colors duration-150 text-white
                                    ${isPending
                                        ? "bg-destructive/50 cursor-not-allowed"
                                        : "bg-destructive hover:bg-destructive/90 cursor-pointer"
                                    }`}
                            >
                                <LoadingSwap isLoading={isPending} className="flex items-center gap-2">
                                    <Trash2 className="size-4" />
                                    Delete account
                                </LoadingSwap>
                            </motion.button>

                            <button
                                type="button"
                                onClick={() => router.push("/dashboard")}
                                disabled={isPending}
                                className="w-full h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm bg-muted/60 hover:bg-muted text-foreground border border-border/70 transition-colors duration-150 cursor-pointer"
                            >
                                Cancel
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </AuthCenterLayout>
    );
}

export default function ConfirmDeleteAccountPage() {
    return (
        <Suspense fallback={<LoadingScreen />}>
            <ConfirmDeleteAccountContent />
        </Suspense>
    );
}
