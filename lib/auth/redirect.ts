import { UserStatus } from "@/lib/generated/prisma/enums";

export interface AuthRedirectUser {
  banned?: boolean | null;
  banReason?: string | null;
  status?: UserStatus | string | null;
}

const NON_PRESERVABLE_PATHS = [
  "/login",
  "/signup",
  "/signout",
  "/setup",
  "/two-factor",
  "/forgot-password",
  "/reset-password",
  "/confirm-delete-account",
  "/error",
  "/banned",
  "/suspended",
  "/pending-approval",
  "/expired",
  "/unauthorized",
  "/server-error",
  "/api",
];

/**
 * Validates and normalizes an internal redirect path to prevent open-redirect attacks
 * and redirect loops back into auth/error/signout routes.
 */
export function sanitizeCallbackUrl(rawUrl?: string | null): string | undefined {
  if (!rawUrl || typeof rawUrl !== "string") return undefined;

  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return undefined;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") return undefined;

    const cleanPath = parsed.pathname;
    if (
      cleanPath === "/" ||
      NON_PRESERVABLE_PATHS.some(
        (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
      )
    ) {
      return undefined;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return undefined;
  }
}

/**
 * Builds the /login URL while preserving the user's intended destination URL.
 */
export function buildLoginUrl(callbackUrl?: string | null): string {
  const safeCallbackUrl = sanitizeCallbackUrl(callbackUrl);
  if (!safeCallbackUrl || safeCallbackUrl === "/dashboard") {
    return "/login";
  }

  return `/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`;
}

/**
 * Resolves the post-authentication destination route based on user account status.
 * Shared across Server Components and Client Components to keep access-control routing consistent
 * and easy to extend with new user statuses or onboarding steps.
 */
export function getAuthenticatedRedirectPath(
  user?: AuthRedirectUser | null,
  callbackUrl?: string | null
): string {
  if (!user) return buildLoginUrl(callbackUrl);

  if (user.banned || user.status === UserStatus.banned) {
    const reason = user.banReason ? `?reason=${encodeURIComponent(user.banReason)}` : "";
    return `/banned${reason}`;
  }

  if (user.status === UserStatus.pendingapproval) {
    return "/pending-approval";
  }

  if (user.status === UserStatus.suspended) {
    return "/suspended";
  }

  return sanitizeCallbackUrl(callbackUrl) || "/dashboard";
}
