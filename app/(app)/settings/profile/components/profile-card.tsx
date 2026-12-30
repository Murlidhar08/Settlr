"use client";

import { useState } from "react";
import { DocumentPreview } from "@/components/document-preview";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { cn, getFileUrl } from "@/lib/utils";

interface ProfileCardProps {
  user?: {
    name?: string | null;
    username?: string | null;
    image?: string | null;
  } | null;
}

export function ProfileCard({ user }: ProfileCardProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const handle =
    user?.username || user?.name?.toLowerCase().replace(/\s+/g, "") || "";

  return (
    <>
      <section className="flex flex-col sm:flex-row sm:items-center gap-5 p-6 rounded-xl bg-card border border-border/70">
        <div
          className={cn(
            "shrink-0 w-fit",
            user?.image && "cursor-pointer"
          )}
          onClick={() => user?.image && setIsPreviewOpen(true)}
        >
          <Avatar className="size-20 border border-border/70">
            <AvatarImage
              src={getFileUrl(user?.image)}
              alt={user?.name ?? "User"}
              className="object-cover"
            />
            <AvatarFallback className="p-0 overflow-hidden bg-transparent">
              <WinkfoldAvatar name={user?.name || user?.username} interactive />
            </AvatarFallback>
          </Avatar>
        </div>

        <div className="space-y-1 min-w-0">
          <h2 className="text-xl leading-tight font-medium text-foreground truncate">
            {user?.name || "Unnamed user"}
          </h2>
          {handle && (
            <p className="font-mono text-sm text-muted-foreground truncate">
              @{handle}
            </p>
          )}
        </div>
      </section>

      {user?.image && (
        <DocumentPreview
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          url={getFileUrl(user.image)}
          fileName={`${user.name}-profile-picture`}
        />
      )}
    </>
  );
}
