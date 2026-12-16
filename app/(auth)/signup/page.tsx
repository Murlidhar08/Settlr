import { getServerSession } from "@/lib/auth/auth";
import { getAuthenticatedRedirectPath, sanitizeCallbackUrl } from "@/lib/auth/redirect";
import { redirect } from "next/navigation";
import { SignupForm } from "./components/signup-form";

interface SignupPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const safeCallbackUrl = sanitizeCallbackUrl(params.callbackUrl);

  // Redirect already authenticated users on the server to prevent form flicker
  const session = await getServerSession();
  if (session?.user) {
    redirect(getAuthenticatedRedirectPath(session.user, safeCallbackUrl) as any);
  }

  return <SignupForm callbackUrl={safeCallbackUrl} />;
}
