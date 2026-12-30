"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { itemVariants } from "@/lib/animations";
import { ERROR_PAGES_COPY } from "@/lib/config/auth-error-copy";

export default function UnauthorizedPage() {
    const copy = ERROR_PAGES_COPY.unauthorized;

    return (
        <AuthCenterLayout
            labelsList={copy}
            colorTheme="amber"
            icon={<Lock size={56} className="text-white relative z-10 stroke-[1.5]" />}
            footer="Role-Based Access Control Enforcement"
        >
            {/* CENTER AREA */}
            <div className="flex flex-col justify-center max-w-md mx-auto w-full py-8 lg:py-0">
                <motion.div variants={itemVariants} className="mb-6 text-center lg:text-left">
                    <div className="size-14 bg-amber-500/12 border border-amber-500/20 rounded-xl flex items-center justify-center mb-5 mx-auto lg:mx-0">
                        <Lock className="size-7 text-amber-600 dark:text-amber-400" />
                    </div>
                    <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold mb-1.5">
                        Access denied
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        You don&apos;t have permission to view this page (403).
                    </p>
                </motion.div>

                <motion.div variants={itemVariants}>
                    <Link
                        href="/"
                        className="w-full h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm bg-foreground text-background hover:opacity-90 transition-opacity duration-150"
                    >
                        <ArrowLeft className="size-4" />
                        Go back
                    </Link>
                </motion.div>
            </div>
        </AuthCenterLayout>
    );
}
