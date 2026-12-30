"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Link2Off } from "lucide-react";
import Link from "next/link";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { itemVariants } from "@/lib/animations";
import { ERROR_PAGES_COPY } from "@/lib/config/auth-error-copy";

export default function ExpiredTokenPage() {
    const copy = ERROR_PAGES_COPY.expired;

    return (
        <AuthCenterLayout
            labelsList={copy}
            colorTheme="primary"
            icon={<Link2Off size={56} className="text-white relative z-10 stroke-[1.5]" />}
            footer="Link Lifecycle Protection"
        >
            {/* CENTER AREA */}
            <div className="flex flex-col justify-center max-w-md mx-auto w-full py-8 lg:py-0">
                <motion.div variants={itemVariants} className="mb-6 text-center lg:text-left">
                    <div className="size-14 bg-primary/12 border border-primary/20 rounded-xl flex items-center justify-center mb-5 mx-auto lg:mx-0">
                        <Link2Off className="size-7 text-primary" />
                    </div>
                    <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold mb-1.5">
                        Link expired
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        This link is no longer valid because it expired or was already used.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants}>
                    <Link
                        href="/login"
                        className="w-full h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm bg-foreground text-background hover:opacity-90 transition-opacity duration-150"
                    >
                        <ArrowLeft className="size-4" />
                        Back to sign in
                    </Link>
                </motion.div>
            </div>
        </AuthCenterLayout>
    );
}
