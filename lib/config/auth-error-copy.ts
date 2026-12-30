import { APP } from "@/lib/config/repo";

/**
 * ==============================================================================
 * Centralized Copy Configuration for Error & Auth Pages
 * ==============================================================================
 * 
 * Brand and hero messaging for pages under `app/(error)` and `app/(auth)`
 * are centralized here. General UI labels, buttons, and validation messages
 * live directly inside their respective page components.
 * 
 * Placeholders like `{appName}` and `{email}` are dynamically interpolated
 * via the `formatCopy(text, vars)` helper function.
 */

// ------------------------------------------------------------------------------
// Helper: formatCopy
// Replaces {appName} with current APP.NAME and any dynamic variables
// ------------------------------------------------------------------------------
export function formatCopy(
  template: string,
  variables?: Record<string, string | number>
): string {
  let result = template.replace(
    /\{appName\}/g,
    APP.NAME
  );
  if (variables) {
    for (const [key, value] of Object.entries(variables)) {
      result = result.replace(new RegExp(`\\{${key}\\}`, "g"), String(value));
    }
  }
  return result;
}

// ------------------------------------------------------------------------------
// Error Pages Copy (`app/(error)`)
// ------------------------------------------------------------------------------
export const ERROR_PAGES_COPY = {
  banned: {
    hero: {
      titleLine1: "Account",
      titleLine2: "banned",
      description: "This account is blocked due to a policy violation.",
    },
  },

  expired: {
    hero: {
      titleLine1: "Link",
      titleLine2: "expired",
      description: "Verification links are single-use and expire shortly after they are sent.",
    },
  },

  notFound: {
    hero: {
      titleLine1: "Page",
      titleLine2: "not found",
      description: "This route does not exist or may have moved.",
    },
  },

  pendingApproval: {
    hero: {
      titleLine1: "Pending",
      titleLine2: "approval",
      description: "An administrator is reviewing this account before enabling access.",
    },
  },

  serverError: {
    hero: {
      titleLine1: "Server",
      titleLine2: "error",
      description: "An unexpected error occurred on our side. Try again shortly.",
    },
  },

  suspended: {
    hero: {
      titleLine1: "Account",
      titleLine2: "suspended",
      description: "Access is temporarily paused. Contact support to resolve the hold.",
    },
  },

  unauthorized: {
    hero: {
      titleLine1: "Access",
      titleLine2: "denied",
      description: "Your role does not include permission to view this resource.",
    },
  },
} as const;

// ------------------------------------------------------------------------------
// Auth Pages Copy (`app/(auth)`)
// ------------------------------------------------------------------------------
export const AUTH_PAGES_COPY = {
  login: {
    hero: {
      titleLine1: "Sign in to",
      titleLine2: APP.NAME,
      description: "Use your password, passkey, or linked account to continue.",
    },
  },

  signup: {
    subtitle: `Create your ${APP.NAME} account.`,
    hero: {
      titleLine1: "Create an",
      titleLine2: "account",
      description: "Register with your email and a unique username to get access.",
    },
  },

  forgotPassword: {
    hero: {
      titleLine1: "Account",
      titleLine2: "recovery",
      description: "Request a single-use link to choose a new password.",
    },
  },

  resetPassword: {
    hero: {
      titleLine1: "Set a new",
      titleLine2: "password",
      description: "Resetting your password updates active sessions across your devices.",
    },
  },

  twoFactor: {
    hero: {
      titleLine1: "Two-factor",
      titleLine2: "verification",
      description: "Confirm your identity with a time-based code or backup code.",
    },
  },

  confirmDeleteAccount: {
    hero: {
      confirm: {
        titleLine1: "Permanent",
        titleLine2: "deletion",
        description: "Confirming removes your account, profile, documents, and sessions.",
      },
      deleted: {
        titleLine1: "Account",
        titleLine2: "deleted",
        description: "Your data and active sessions have been removed.",
      },
      expired: {
        titleLine1: "Link",
        titleLine2: "expired",
        description: "This deletion link is invalid or has expired.",
      },
    },
  },

  setup: {
    subtitle: `Create the first administrator account for ${APP.NAME}.`,
    footer: `Self-hosted ${APP.NAME} instance`,
    hero: {
      titleLine1: "Initial",
      titleLine2: "setup",
      description: "Configure the root administrator account using the token from server logs.",
    },
  },

  error: {
    hero: {
      titleLine1: "Request",
      titleLine2: "failed",
      description: "Review the details below or return to sign in.",
    },
  },
} as const;

// ------------------------------------------------------------------------------
// Type Definitions
// ------------------------------------------------------------------------------
export type ErrorPagesCopy = typeof ERROR_PAGES_COPY;
export type AuthPagesCopy = typeof AUTH_PAGES_COPY;
export type ErrorPageKey = keyof ErrorPagesCopy;
export type AuthPageKey = keyof AuthPagesCopy;
