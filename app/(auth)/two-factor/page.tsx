import { getServerSession } from "@/lib/auth/auth";
import { getAuthenticatedRedirectPath, sanitizeCallbackUrl } from "@/lib/auth/redirect";
import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import TwoFactorClient from "./components/two-factor-client";

interface TwoFactorPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}

export default async function TwoFactorPage({ searchParams }: TwoFactorPageProps) {
  const params = await searchParams;
  const safeCallbackUrl = sanitizeCallbackUrl(params.callbackUrl);
  const session = await getServerSession();

  // Check for pending 2FA challenge cookie on the server
  const cookieStore = await cookies();
  const has2faCookie = cookieStore.getAll().some((c) => /two_factor/.test(c.name));

  // If no 2FA pending challenge cookie exists, route based on session state
  if (!has2faCookie) {
    if (session?.user) {
      redirect(getAuthenticatedRedirectPath(session.user, safeCallbackUrl) as any);
    }
    const loginTarget = safeCallbackUrl
      ? `/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
      : "/login";
    redirect(loginTarget as any, RedirectType.replace);
  }

  return <TwoFactorClient callbackUrl={safeCallbackUrl} />;
}
