"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";

import AuthCenterLayout from "@/components/layout/auth-layout";
import { itemVariants } from "@/lib/animations";
import { ERROR_PAGES_COPY } from "@/lib/config/auth-error-copy";

export default function NotFoundPage() {
    const copy = ERROR_PAGES_COPY.notFound;

    return (
        <AuthCenterLayout
            labelsList={copy}
            colorTheme="primary"
            icon={<Compass size={56} className="text-white relative z-10 stroke-[1.5]" />}
            footer="404 Error - Resource Finder"
        >
            {/* CENTER AREA */}
            <div className="flex flex-col justify-center max-w-md mx-auto w-full py-8 lg:py-0">
                <motion.div variants={itemVariants} className="mb-6 text-center lg:text-left">
                    <div className="size-14 bg-primary/12 border border-primary/20 rounded-xl flex items-center justify-center mb-5 mx-auto lg:mx-0">
                        <Compass className="size-7 text-primary" />
                    </div>
                    <h1 className="text-2xl leading-[1.15] tracking-[-0.02em] font-semibold mb-1.5">
                        Page not found
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        The page you requested doesn&apos;t exist or may have moved.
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
