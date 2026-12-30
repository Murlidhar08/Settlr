"use client";

import { Button } from "@/components/ui/button";
import { tran } from "@/lib/languages/i18n";
import { useCurrentUser } from "@/tanstacks/user";
import { Edit3, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { ProfileCard } from "./profile-card";
import { ProfileDetailsList } from "./profile-details-list";
import { ProfileSkeleton } from "./profile-skeleton";

export function ProfileView() {
  const router = useRouter();
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) return <ProfileSkeleton />;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pb-8">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
            Profile
          </h1>
          <p className="text-sm text-muted-foreground">
            View your personal information and contact details
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/signout")}
            className="h-9 rounded-lg px-3 text-sm font-medium border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors duration-150 gap-2 cursor-pointer"
          >
            <LogOut className="size-4" strokeWidth={1.5} />
            <span>{tran("profile.signout")}</span>
          </Button>
          <Button
            type="button"
            onClick={() => router.push("/settings/profile/edit")}
            className="h-9 rounded-lg px-4 text-sm font-medium gap-2 transition-colors duration-150 cursor-pointer"
          >
            <Edit3 className="size-4" strokeWidth={1.5} />
            <span>{tran("profile.edit.title")}</span>
          </Button>
        </div>
      </header>

      <ProfileCard user={user} />

      <ProfileDetailsList user={user} />
    </div>
  );
}
