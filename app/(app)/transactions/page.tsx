export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/auth/auth";
import { getAuthenticatedRedirectPath } from "@/lib/auth/redirect";

export default async function TransactionPage() {
    const session = await getUserSession();
    const statusRedirect = getAuthenticatedRedirectPath(session.user);
    redirect(statusRedirect as any);
}
