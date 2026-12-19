// Packages
import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin as adminPlugin, customSession, haveIBeenPwned, lastLoginMethod, multiSession, twoFactor, username, captcha } from "better-auth/plugins";
import { redirect } from "next/navigation";
import crypto from "crypto";

// Lib
import { sendMail } from "../nodemailer";
import { prisma } from "../prisma/prisma";
import { ac, parseRoles, roles } from "./permissions";
import { deleteUserPhysicalFiles } from "../user-cleanup";

// Template
import { createDefaultAccountsForBusiness } from "@/actions/business.actions";
import { headers } from "next/headers";
import { envServer } from "../env.server";
import { Currency, ThemeMode, UserStatus } from "../generated/prisma/enums";
import { MAX_ACCOUNTS } from "../config/constants";
import { getDeleteAccountEmailHtml } from "../templates/email-delete-account";
import { getPasswordResetSuccessEmailHtml } from "../templates/email-password-reseted";
import { getResetPasswordEmailHtml } from "../templates/email-reset-password";
import { getVerificationEmailHtml } from "../templates/email-verification";
import { toSlug } from "../utils";
import { APP } from "@/lib/config/repo";
import { buildLoginUrl } from "./redirect";

const FORBIDDEN_SELF_UPDATE_FIELDS = [
  "role",
  "roles",
  "status",
  "banned",
  "banReason",
  "banExpires",
  "emailVerified",
  "twoFactorEnabled",
];

function isValidUserImage(image: unknown, targetUserId: string): boolean {
  if (image === undefined || image === null || image === "") return true;
  if (typeof image !== "string") return false;

  const trimmed = image.trim();
  if (!trimmed || trimmed.includes("..") || trimmed.includes("\\")) return false;

  if (trimmed.startsWith("/api/files/")) {
    if (!trimmed.startsWith(`/api/files/profile/${targetUserId}.`)) return false;
    const escapedId = targetUserId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const profileRegex = new RegExp(
      `^\\/api\\/files\\/profile\\/${escapedId}\\.(png|jpg|jpeg|webp)(?:\\?v=\\d+)?$`,
      "i"
    );
    return profileRegex.test(trimmed);
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || (envServer.NODE_ENV !== "production" && parsed.protocol === "http:");
  } catch {
    return false;
  }
}

async function enforceAdminTargetInvariants(params: {
  targetUserId: string;
  actorId: string;
  nextRole?: string;
  isDisabling?: boolean;
}) {
  const { targetUserId, actorId, nextRole, isDisabling } = params;
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, role: true },
  });

  if (!target) return;

  const targetIsAdmin = parseRoles(target.role).includes("admin");
  const isDemotingAdmin =
    nextRole !== undefined && targetIsAdmin && !parseRoles(nextRole).includes("admin");

  if (actorId === targetUserId) {
    if (isDisabling) {
      throw new APIError("FORBIDDEN", {
        message: "Cannot ban, suspend, or disable your own account",
      });
    }
    if (isDemotingAdmin) {
      throw new APIError("FORBIDDEN", {
        message: "Cannot remove your own administrator role",
      });
    }
  }

  if ((isDisabling || isDemotingAdmin) && targetIsAdmin) {
    const otherActiveAdmins = await prisma.user.count({
      where: {
        id: { not: targetUserId },
        role: { contains: "admin" },
        status: UserStatus.approved,
        banned: false,
      },
    });
    if (otherActiveAdmins === 0) {
      throw new APIError("FORBIDDEN", {
        message: "Cannot remove, demote, or disable the last active administrator",
      });
    }
  }
}

/**
 * Generates an HMAC signature for authenticating internal admin setup calls.
 */
export const getSetupSignature = () => {
  return crypto
    .createHmac("sha256", envServer.BETTER_AUTH_SECRET)
    .update("internal-admin-setup")
    .digest("hex");
};

export const auth = betterAuth({
  appName: APP.NAME,
  baseURL: envServer.BETTER_AUTH_URL,
  secret: envServer.BETTER_AUTH_SECRET,
  errorPage: "/error",
  trustedOrigins: [
    envServer.BETTER_AUTH_URL,
    ...(envServer.BETTER_AUTH_TRUSTED_ORIGINS
      ? envServer.BETTER_AUTH_TRUSTED_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean)
      : []),
  ],
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    storage: "database",
    modelName: "rateLimit",
    customRules: {
      "/sign-in/*": { window: 60, max: 5 },
      "/sign-up/*": { window: 60, max: 5 },
      "/two-factor/*": { window: 60, max: 5 },
      "/forget-password": { window: 60, max: 3 },
      "/reset-password": { window: 60, max: 5 },
      "/request-password-reset": { window: 60, max: 3 },
    },
  },
  advanced: {
    cookiePrefix: toSlug(APP.NAME),
    ipAddress: {
      ipAddressHeaders: ["x-forwarded-for", "cf-connecting-ip", "x-real-ip"],
      trustedProxies: [
        "127.0.0.1",
        "::1",
        "10.0.0.0/8",
        "172.16.0.0/12",
        "192.168.0.0/16",
        ...(envServer.TRUSTED_PROXIES ? envServer.TRUSTED_PROXIES.split(",").map((s) => s.trim()).filter(Boolean) : []),
      ],
    },
  },

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  user: {
    additionalFields: {
      contactNo: {
        type: "string",
        required: false
      },
      address: {
        type: "string",
        required: false
      },
      activeBusinessId: {
        type: "string",
        required: false
      },
      status: {
        type: "string",
        required: false
      }
    },
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url, token }: any) => {
        try {
          const confirmUrl = token ? `${envServer.BETTER_AUTH_URL}/confirm-delete-account?token=${token}` : url;
          const emailHtml = getDeleteAccountEmailHtml(user.email, confirmUrl);

          // Dev-only helper
          if (envServer.NODE_ENV === "development") {
            console.log("Delete confirmation URL (dev only):", confirmUrl);
          }

          const { data, error } = await sendMail({
            sendTo: user.email,
            subject: "Confirm Account Deletion",
            htmlContent: emailHtml
          });

          if (error) {
            console.error("Failed to send delete account email:", error);
            throw new Error("Failed to send delete account email");
          }

          console.log("Delete account confirmation email sent to:", user.email);
          console.log("Email ID:", data?.id);
        } catch (error) {
          console.error("Error in sendDeleteAccountVerification:", error);
          throw error;
        }
      },
      beforeDelete: async (user: any) => {
        if (user?.id) {
          const otherUsersCount = await prisma.user.count({
            where: { id: { not: user.id } },
          });
          if (otherUsersCount > 0) {
            const target = await prisma.user.findUnique({
              where: { id: user.id },
              select: { role: true },
            });
            if (target && parseRoles(target.role).includes("admin")) {
              const otherActiveAdmins = await prisma.user.count({
                where: {
                  id: { not: user.id },
                  role: { contains: "admin" },
                  status: UserStatus.approved,
                  banned: false,
                },
              });
              if (otherActiveAdmins === 0) {
                throw new APIError("FORBIDDEN", {
                  message: "Cannot remove, demote, or disable the last active administrator",
                });
              }
            }
          }
        }

        try {
          if (user?.id) {
            await deleteUserPhysicalFiles(user.id);
          }
        } catch (e) {
          console.error("Error cleaning up user files before delete:", e);
        }
      }
    }
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    // Send password reset mail
    sendResetPassword: async ({ user, url }) => {
      try {
        // In development, also log the URL for easy testing
        if (envServer.NODE_ENV === "development") {
          console.log("verification URL (dev only):", url)
        }

        const emailHtml = getResetPasswordEmailHtml(user.email, url)
        const { data, error } = await sendMail({
          sendTo: user.email,
          subject: "Reset Your Password",
          htmlContent: emailHtml
        });

        if (error) {
          console.error("Failed to send reset password email:", error)
          throw new Error("Failed to send reset password email")
        }
        console.log("Reset password email sent successfully to:", user.email)
        console.log("Email data:", data)
      } catch (error) {
        console.error("Error in sendResetPassword:", error)
        throw error
      }
    },

    // Send password reset successfully mail
    onPasswordReset: async ({ user }) => {
      try {
        // M-1: Unconditionally revoke all sessions for this user on password reset
        await prisma.session.deleteMany({
          where: {
            userId: user.id,
          },
        });
        console.log(`Successfully revoked all sessions for user ${user.email} on password reset.`);

        const appUrl = envServer.BETTER_AUTH_URL;
        const emailHtml = getPasswordResetSuccessEmailHtml(user.email, appUrl);

        const { data, error } = await sendMail({
          sendTo: user.email,
          subject: "Password Reset Successful",
          htmlContent: emailHtml
        });

        if (error) {
          console.error("Failed to send password reset success email:", error);
          throw new Error("Failed to send password reset success email");
        }

        console.log("Password reset success email sent to:", user.email);
        console.log("Email data:", data);
      } catch (err) {
        console.error("Error in onPasswordReset:", err);
        throw err;
      }
    }
  },
  emailVerification: {
    // After sign up verification link sended to mail
    sendVerificationEmail: async ({ user, url }) => {
      try {
        const emailHtml = getVerificationEmailHtml(user.email, url);

        // In development, also log the URL for easy testing
        if (envServer.NODE_ENV === "development") {
          console.log("verification URL (dev only):", url)
        }

        // Send the email
        const { data, error } = await sendMail({
          sendTo: user.email,
          subject: "Verify Email",
          htmlContent: emailHtml
        });

        if (error) {
          console.error("Failed to send verification password email:", error)
          throw new Error("Failed to send verification password email")
        }
        console.log("Verification password email sent successfully to:", user.email)
        console.log("Email ID:", data?.id)
      } catch (error) {
        console.error("Error in sendVerificationMail:", error)
        throw error
      }
    },
    afterEmailVerification: async (user) => {
      console.log(`${user.email} has been successfully verified!`);
    }
  },
  socialProviders: {
    ...(envServer.GOOGLE_CLIENT_ID && envServer.GOOGLE_CLIENT_SECRET ? {
      google: {
        clientId: envServer.GOOGLE_CLIENT_ID as string,
        clientSecret: envServer.GOOGLE_CLIENT_SECRET as string,
        prompt: "select_account",
      }
    } : {}),
    ...(envServer.DISCORD_CLIENT_ID && envServer.DISCORD_CLIENT_SECRET ? {
      discord: {
        clientId: envServer.DISCORD_CLIENT_ID as string,
        clientSecret: envServer.DISCORD_CLIENT_SECRET as string,
      }
    } : {}),
    ...(envServer.FACEBOOK_CLIENT_ID && envServer.FACEBOOK_CLIENT_SECRET ? {
      facebook: {
        clientId: envServer.FACEBOOK_CLIENT_ID as string,
        clientSecret: envServer.FACEBOOK_CLIENT_SECRET as string,
      }
    } : {}),
  },
  session: {
    cookieCache: {
      enabled: false,
    },
    expiresIn: 60 * 60 * 24 * 3, // 3 days
    updateAge: 60 * 60 * 12,     // 12 hours
    freshAge: 60 * 15,           // 15 minutes
  },
  plugins: [
    adminPlugin({
      ac,
      roles,
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
    twoFactor(),
    lastLoginMethod(),
    passkey(),
    customSession(async ({ user, session }) => {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          contactNo: true,
          address: true,
          activeBusinessId: true,
          twoFactorEnabled: true,
          role: true,
          banned: true,
          banReason: true,
          status: true,

          // current session context
          sessions: {
            where: { id: session.id },
            select: {
              id: true,
              impersonatedBy: true
            },
            take: 1,
          },

          // user preferences
          userSettings: {
            select: {
              currency: true,
              locale: true,
              dateFormat: true,
              timeFormat: true,
              language: true,
              theme: true,
              debug: true
            },
          },
        },
      })

      const activeBusinessId = dbUser?.activeBusinessId
      const settings = dbUser?.userSettings
      const dbSession = dbUser?.sessions[0];
      const userRole = dbUser?.role ?? "user";

      // Fetch active business defaults if available
      let businessDefaults = {
        defAccId: null,
        defIncomeAccId: null,
        defExpenseAccId: null,
      };

      if (activeBusinessId) {
        const business = await prisma.business.findUnique({
          where: { id: activeBusinessId },
          select: {
            defAccId: true,
            defIncomeAccId: true,
            defExpenseAccId: true,
          }
        });
        if (business) {
          businessDefaults = {
            defAccId: (business.defAccId as any) ?? null,
            defIncomeAccId: (business.defIncomeAccId as any) ?? null,
            defExpenseAccId: (business.defExpenseAccId as any) ?? null,
          };
        }
      }

      return {
        session: {
          ...session,
          impersonatedBy: dbSession?.impersonatedBy ?? null,

          userSettings: {
            currency: settings?.currency ?? Currency.INR,
            locale: settings?.locale ?? "en-IN",
            dateFormat: settings?.dateFormat ?? "dd MMM, yyyy",
            timeFormat: settings?.timeFormat ?? "hh:mm a",
            language: settings?.language ?? "en",
            theme: settings?.theme ?? ThemeMode.LIGHT,
            debug: settings?.debug ?? false,
            ...businessDefaults,
          },
        },

        user: {
          ...user,
          status: dbUser?.status ?? UserStatus.pendingapproval,
          activeBusinessId: activeBusinessId,
          role: userRole,
          roles: parseRoles(userRole),
          contactNo: dbUser?.contactNo,
          address: dbUser?.address,
          twoFactorEnabled: dbUser?.twoFactorEnabled ?? false,
          banned: dbUser?.banned ?? false,
          banReason: dbUser?.banReason ?? null
        },
      }
    }),
    multiSession({
      maximumSessions: MAX_ACCOUNTS,
    }),
    haveIBeenPwned({
      enabled: envServer.ADVANCE_PASS_CHECK?.toLowerCase() == "true",
      customPasswordCompromisedMessage: "This password has appeared in data breaches. Please choose a stronger, unique password."
    }),
    username(),
    nextCookies(),
    ...((envServer.TURNSTILE_SECRET_KEY && envServer.TURNSTILE_SITE_KEY) ? [
      captcha({
        provider: "cloudflare-turnstile",
        secretKey: envServer.TURNSTILE_SECRET_KEY as string,
        endpoints: [
          "/sign-in/email",
          "/sign-in/username",
          "/sign-up/email",
          "/forget-password",
          "/request-password-reset",
        ],
      }),
    ] : []),
  ],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const isProtectedAdminPath =
        ctx.path.startsWith("/admin") && ctx.path !== "/admin/stop-impersonating";
      const isUpdateUserPath = ctx.path === "/update-user";

      if (!isProtectedAdminPath && !isUpdateUserPath) {
        return;
      }

      if (!ctx.headers) {
        return;
      }

      const sessionResult = await getSessionFromCtx(
        {
          ...ctx,
          context: { ...ctx.context },
          responseHeaders: ctx.responseHeaders ?? new Headers(),
        } as typeof ctx,
        { disableCookieCache: true, disableRefresh: true }
      );

      const actorId = sessionResult?.user?.id;
      if (!actorId) {
        return;
      }

      const actorDb = await prisma.user.findUnique({
        where: { id: actorId },
        select: { id: true, banned: true, status: true },
      });

      if (!actorDb || actorDb.banned || actorDb.status !== UserStatus.approved) {
        throw new APIError("FORBIDDEN", {
          message: "Account is not approved or is restricted from performing this action",
        });
      }

      if (isUpdateUserPath && ctx.body && typeof ctx.body === "object") {
        const bodyRecord = ctx.body as Record<string, unknown>;
        for (const forbiddenField of FORBIDDEN_SELF_UPDATE_FIELDS) {
          if (forbiddenField in bodyRecord) {
            throw new APIError("FORBIDDEN", {
              message: `Modifying restricted field '${forbiddenField}' is not allowed`,
            });
          }
        }
        if ("image" in bodyRecord && !isValidUserImage(bodyRecord.image, actorId)) {
          throw new APIError("BAD_REQUEST", {
            message: "Invalid profile image path or URL",
          });
        }
        return;
      }

      if (ctx.path === "/admin/set-role") {
        const body = ctx.body as { userId?: string; role?: string | string[] } | undefined;
        if (body?.userId) {
          const nextRole = Array.isArray(body.role) ? body.role.join(",") : body.role;
          await enforceAdminTargetInvariants({
            targetUserId: body.userId,
            actorId,
            nextRole,
          });
        }
        return;
      }

      if (ctx.path === "/admin/update-user") {
        const body = ctx.body as { userId?: string; data?: Record<string, unknown> } | undefined;
        if (body?.userId && body.data && typeof body.data === "object") {
          if ("image" in body.data && !isValidUserImage(body.data.image, body.userId)) {
            throw new APIError("BAD_REQUEST", {
              message: "Invalid profile image path or URL",
            });
          }

          const rawRole = body.data.role;
          const nextRole = Array.isArray(rawRole)
            ? rawRole.join(",")
            : typeof rawRole === "string"
              ? rawRole
              : undefined;
          const isDisabling =
            body.data.banned === true ||
            (body.data.status !== undefined && body.data.status !== UserStatus.approved);

          await enforceAdminTargetInvariants({
            targetUserId: body.userId,
            actorId,
            nextRole,
            isDisabling,
          });
        }
        return;
      }

      if (ctx.path === "/admin/ban-user") {
        const body = ctx.body as { userId?: string } | undefined;
        if (body?.userId) {
          await enforceAdminTargetInvariants({
            targetUserId: body.userId,
            actorId,
            isDisabling: true,
          });
        }
        return;
      }

      if (ctx.path === "/admin/remove-user") {
        const body = ctx.body as { userId?: string } | undefined;
        if (body?.userId) {
          if (body.userId === actorId) {
            throw new APIError("FORBIDDEN", {
              message: "Cannot delete your own account",
            });
          }
          const otherUsersCount = await prisma.user.count({
            where: { id: { not: body.userId } },
          });
          if (otherUsersCount > 0) {
            await enforceAdminTargetInvariants({
              targetUserId: body.userId,
              actorId,
              isDisabling: true,
            });
          }
        }
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (_user, context) => {
          const setupHeader = context?.headers?.get("x-setup-token");
          const expectedToken = getSetupSignature();
          const isSetupRequest =
            typeof setupHeader === "string" &&
            setupHeader.length === expectedToken.length &&
            crypto.timingSafeEqual(
              Buffer.from(setupHeader, "utf8"),
              Buffer.from(expectedToken, "utf8")
            );

          if (!isSetupRequest) {
            const adminCount = await prisma.user.count({
              where: {
                role: { contains: "admin" },
              },
            });

            if (adminCount === 0) {
              // N-3: Refuse public sign-up when no admin exists to prevent squatting and locking out setup
              return false;
            }
          }
        },
        after: async (user) => {
          if (!user?.id) return;

          // Check if business already exists
          const existing = await prisma.business.findFirst({
            where: { ownerId: user.id }
          });

          if (existing) return;

          // Create business first without defaults
          const defaultBusiness = await prisma.business.create({
            data: {
              name: `${user.name || "Default"} Business`,
              ownerId: user.id,
            }
          });

          // Create default accounts for this business
          await createDefaultAccountsForBusiness(defaultBusiness.id);

          // Set activeBusinessId for the new user
          await prisma.user.update({
            where: { id: user.id },
            data: { activeBusinessId: defaultBusiness.id }
          });
          console.log(`Default setup completed for new user: ${user.email}`);
        }
      }
    }
  }
});

export type Auth = typeof auth;

/**
 * Retrieves the current session safely without redirecting.
 * Recommended for API routes, handlers, and Server Actions.
 */
export const getServerSession = async () => {
  try {
    return await auth.api.getSession({
      headers: await headers()
    });
  } catch {
    return null;
  }
};

/**
 * Retrieves the current session and redirects to /login (preserving requested URL) if unauthenticated.
 * Recommended for Server Components and protected pages.
 */
export const getUserSession = async () => {
  const session = await getServerSession();

  if (session == null) {
    const reqHeaders = await headers();
    const targetUrl = reqHeaders.get("x-current-url") || reqHeaders.get("x-pathname");
    redirect(buildLoginUrl(targetUrl) as any);
  }

  return session;
};
