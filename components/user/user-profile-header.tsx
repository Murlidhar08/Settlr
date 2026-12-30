"use client";

import { DocumentPreview } from "@/components/document-preview";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession } from "@/lib/auth/auth-client";
import { cn, getFileUrl } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useUploadProfileImage } from "@/tanstacks/user";
import { getRoleBadgeColor } from "@/utility/common-function";
import { AtSign, Camera, Loader2, MapPin, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { WinkfoldAvatar } from "./winkfold-avatar";

interface UserProfileHeaderProps {
  user?: any;
  isEditing?: boolean;
}

export function UserProfileHeader({
  user,
  isEditing = false,
}: UserProfileHeaderProps) {
  const router = useRouter();
  const { data: sessionData } = useSession();
  const currentUser = sessionData?.user;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const uploadProfileImageMutation = useUploadProfileImage();

  if (!user) {
    return (
      <header className="flex items-center gap-4 pb-5 border-b border-border/70">
        <Avatar className="size-16 rounded-full border border-border/80 shrink-0">
          <AvatarFallback className="rounded-full p-0 overflow-hidden bg-transparent">
            <WinkfoldAvatar name="New User" interactive />
          </AvatarFallback>
        </Avatar>
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl leading-[1.15] font-medium text-foreground">
            New user
          </h1>
          <p className="text-sm text-muted-foreground">
            Create a user profile and assign roles
          </p>
        </div>
      </header>
    );
  }

  const canEdit =
    currentUser && (currentUser.id === user.id || currentUser.role === "admin");
  const isAdminTarget = (user.roleTypes || []).includes("admin") || user.role?.includes("admin");

  const handleAvatarClick = () => {
    if (!canEdit || isUploading) return;
    fileInputRef.current?.click();
  };

  const handleAvatarContainerClick = () => {
    if (!isEditing && user.image) {
      setIsPreviewOpen(true);
    } else if (canEdit) {
      handleAvatarClick();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Select an image file");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      await uploadProfileImageMutation.mutateAsync({
        formData,
        userId: user.id,
      });
      toast.success("Profile photo updated");
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to upload photo");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
      <div className="flex items-center gap-4 min-w-0">
        <div
          className={cn(
            "relative group shrink-0",
            (canEdit || (!isEditing && user.image)) && !isUploading && "cursor-pointer"
          )}
          onClick={handleAvatarContainerClick}
        >
          <Avatar
            className={cn(
              "size-16 sm:size-20 rounded-full relative overflow-hidden",
              isAdminTarget
                ? "ring-2 ring-primary/60 ring-offset-2 ring-offset-background"
                : "border border-border/80"
            )}
          >
            <AvatarImage
              src={getFileUrl(user.image)}
              className="rounded-full object-cover aspect-square"
            />
            <AvatarFallback className="rounded-full p-0 overflow-hidden bg-transparent">
              <WinkfoldAvatar name={user.name || user.email || user.id} interactive />
            </AvatarFallback>

            {canEdit && !isUploading && isEditing && (
              <div
                className="absolute inset-0 bg-black/50 flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-150 hidden md:flex"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAvatarClick();
                }}
              >
                <Camera className="size-4 mb-0.5" strokeWidth={1.5} />
                <span className="text-xs font-medium">Edit</span>
              </div>
            )}

            {isUploading && (
              <div className="absolute inset-0 bg-background/80 flex items-center justify-center text-primary">
                <Loader2 className="size-5 animate-spin" strokeWidth={1.5} />
              </div>
            )}
          </Avatar>

          {canEdit && !isUploading && isEditing ? (
            <button
              type="button"
              aria-label="Change photo"
              className="absolute -bottom-0.5 -right-0.5 bg-primary text-primary-foreground size-7 rounded-full ring-2 ring-background flex md:hidden items-center justify-center cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                handleAvatarClick();
              }}
            >
              <Camera className="size-3.5" strokeWidth={1.75} />
            </button>
          ) : isAdminTarget ? (
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background"
            >
              <ShieldCheck className="size-3.5" strokeWidth={1.75} />
            </span>
          ) : null}

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
        </div>

        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl leading-[1.15] font-medium text-foreground truncate">
              {user.name}
            </h1>
            {isEditing && (
              <span className="rounded-md bg-primary/10 border border-primary/20 px-2 py-0.5 text-xs font-medium text-primary">
                Editing
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-mono text-primary">
              <AtSign className="size-3.5" strokeWidth={1.5} />
              {user.username || "unset"}
            </span>
            {user.address && (
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="size-3.5 shrink-0" strokeWidth={1.5} />
                {user.address}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-1.5 shrink-0">
        {(user.roleTypes || []).map((role: any) => (
          <span
            key={role}
            className={cn(
              "border px-2 py-0.5 rounded-md font-mono text-xs capitalize",
              getRoleBadgeColor(role)
            )}
          >
            {role}
          </span>
        ))}
      </div>

      {user.image && (
        <DocumentPreview
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          url={getFileUrl(user.image)}
          fileName={`${user.name}-profile-picture`}
        />
      )}
    </header>
  );
}
