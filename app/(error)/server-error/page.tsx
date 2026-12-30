"use client";

import { motion } from "framer-motion";
import { ArrowLeft, RefreshCw, ServerCrash } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { itemVariants } from "@/lib/animations";
import { ERROR_PAGES_COPY } from "@/lib/config/auth-error-copy";

export default function ServerErrorPage() {
    const [refreshing, setRefreshing] = useState(false);
    const copy = ERROR_PAGES_COPY.serverError;

    const handleRefresh = () => {
        setRefreshing(true);
        window.location.reload();
    };

    return (
        <AuthCenterLayout
            labelsList={copy}
            colorTheme="slate"
            icon={<ServerCrash size={56} className="text-white relative z-10 stroke-[1.5]" />}
            footer="System Integrity Protection"
        >
            {/* CENTER AREA */}
            <div className="flex flex-col justify-center max-w-md mx-auto w-full py-8 lg:py-0">
                <motion.div variants={itemVariants} className="mb-6 text-center lg:text-left">
                    <div className="size-14 bg-slate-500/12 border border-slate-500/20 rounded-xl flex items-center justify-center mb-5 mx-auto lg:mx-0">
                        <ServerCrash className="size-7 text-slate-600 dark:text-slate-400" />
                    </div>
                    <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold mb-1.5">
                        Server error
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        Something went wrong on our side (500). Refresh or try again shortly.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants}>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="flex-1 h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm bg-foreground text-background hover:opacity-90 transition-opacity duration-150 cursor-pointer"
                        >
                            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
                            {refreshing ? "Refreshing..." : "Refresh"}
                        </button>

                        <Link
                            href="/"
                            className="flex-1 h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm bg-muted/60 hover:bg-muted text-foreground border border-border/70 transition-colors duration-150"
                        >
                            <ArrowLeft className="size-4 text-muted-foreground" />
                            Go home
                        </Link>
                    </div>
                </motion.div>
            </div>
        </AuthCenterLayout>
    );
}
