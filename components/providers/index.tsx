"use client"

import "@winkfold/avatars/styles.css";
import { WinkfoldProvider } from "@winkfold/avatars";
import { ThemeProvider } from "next-themes";
import { ReactNode } from "react";
import { ConfirmProvider } from "./confirm-provider";
import { PromptProvider } from "./prompt-provider";
import { QueryProvider } from "./query-provider";

/* ========================================================= */
/* EXPORTS */
/* ========================================================= */

export * from "./confirm-provider";
export * from "./header-provider";
export * from "./sidebar-provider";
export * from "./prompt-provider";
export * from "./query-provider";
export { TurnstileProvider, useTurnstileContext } from "./turnstile-provider";

/* ========================================================= */
/* GLOBAL PROVIDER */
/* ========================================================= */

export function AppProviders({ children }: { children: ReactNode }) {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
        >
            <QueryProvider>
                <WinkfoldProvider embedStyles={false}>
                    <ConfirmProvider>
                        <PromptProvider>
                            {children}
                        </PromptProvider>
                    </ConfirmProvider>
                </WinkfoldProvider>
            </QueryProvider>
        </ThemeProvider>
    )
}
