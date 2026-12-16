import { passkeyClient } from "@better-auth/passkey/client";
import { adminClient, customSessionClient, inferAdditionalFields, lastLoginMethodClient, multiSessionClient, twoFactorClient, usernameClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { Auth } from "./auth";
import { ac, roles } from "./permissions";
import { sanitizeCallbackUrl } from "./redirect";

/**
 * Single source of truth for auth client
 */
export const authClient = createAuthClient({
  session: {
    cookieCache: {
      enabled: false,
    },
  },
  plugins: [
    customSessionClient<Auth>(),
    inferAdditionalFields<Auth>(),
    twoFactorClient({
      onTwoFactorRedirect: () => {
        const params = new URLSearchParams(window.location.search);
        const safeCallbackUrl = sanitizeCallbackUrl(params.get("callbackUrl"));
        const target = safeCallbackUrl
          ? `/two-factor?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
          : "/two-factor";
        window.location.href = target;
      },
    }),
    lastLoginMethodClient(),
    adminClient({
      ac,
      roles,
    }),
    passkeyClient(),
    multiSessionClient(),
    usernameClient()
  ],
})

export * from "./permissions";

/**
 * Safely purge client-side service worker caches upon signout (N-8)
 */
export const purgeClientCaches = async () => {
  if (typeof window !== "undefined" && "caches" in window) {
    try {
      const cacheNames = await window.caches.keys();
      await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
    } catch {
      // Ignore cache deletion errors
    }
  }
};

/**
 * Re-export helpers for convenience
 */
export const { signIn, signUp, useSession, getSession, resetPassword } = authClient;

export const signOut: typeof authClient.signOut = async (options) => {
  await purgeClientCaches();
  return authClient.signOut(options);
};

/**
 * Social providers
 */
type SocialProvider = "google" | "discord" | "facebook"

export const signInWithSocial = async (provider: SocialProvider, callbackURL?: string) => {
  const safeCallbackUrl = sanitizeCallbackUrl(callbackURL) || "/dashboard";
  return await authClient.signIn.social({
    provider,
    callbackURL: safeCallbackUrl,
  });
};

export const signInWithGoogle = async (callbackURL?: string) =>
  await signInWithSocial("google", callbackURL);
export const signInWithDiscord = async (callbackURL?: string) =>
  await signInWithSocial("discord", callbackURL);
export const signInWithFacebook = async (callbackURL?: string) =>
  await signInWithSocial("facebook", callbackURL);

export * from "./signout";
export * from "./identity-sync";
