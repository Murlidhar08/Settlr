import { getUserSession } from "@/lib/auth/auth";
import { hasAnyRole } from "@/lib/auth/permissions";
import { UserRole } from "@/lib/generated/prisma/enums";
import { AdminNavBar } from "./components/admin-nav-bar";
import { Restricted } from "./components/restricted";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getUserSession();

  if (!hasAnyRole(session?.user?.role, [UserRole.admin, UserRole.moderator])) {
    return <Restricted />;
  }

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-w-0 h-full overflow-hidden">
      <AdminNavBar />
      <div className="flex-1 min-w-0 overflow-y-auto [scrollbar-gutter:stable] px-4 py-6 sm:px-6 lg:p-6 scroll-pb-24">
        {children}
      </div>
    </div>
  );
}
