"use client";

import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { tran } from "@/lib/languages/i18n";
import { getFileUrl } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useRemoveUserProfile, useUploadProfileImage } from "@/tanstacks/user";

interface EditProfileAvatarProps {
  user?: {
    id?: string;
    name?: string | null;
    image?: string | null;
  } | null;
}

export function EditProfileAvatar({ user }: EditProfileAvatarProps) {
  const router = useRouter();
  const uploadImageMutation = useUploadProfileImage();
  const removeAvatarMutation = useRemoveUserProfile();

  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    if (isUploading) return;
    fileInputRef.current?.click();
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
      await uploadImageMutation.mutateAsync({ formData, userId: user?.id });
      toast.success(tran("profile.edit.msg.profile_updated_successfully"));
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to upload profile picture");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (isUploading || !user?.id) return;
    setIsUploading(true);
    try {
      await removeAvatarMutation.mutateAsync(user.id);
      toast.success("Profile picture removed");
      router.refresh();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Something went wrong");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-5">
      <div className="relative shrink-0 w-fit">
        <Avatar
          className="size-20 border border-border/70 cursor-pointer relative overflow-hidden"
          onClick={handleAvatarClick}
        >
          <AvatarImage src={getFileUrl(user?.image)} className="object-cover" />
          <AvatarFallback className="p-0 overflow-hidden bg-transparent">
            <WinkfoldAvatar name={user?.name || user?.id} interactive />
          </AvatarFallback>
          {isUploading && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center text-foreground">
              <Loader2 className="size-5 animate-spin" strokeWidth={1.5} />
            </div>
          )}
        </Avatar>
      </div>

      <div className="space-y-3 min-w-0">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-foreground">Profile photo</p>
          <p className="text-xs text-muted-foreground">
            {tran("profile.edit.upload_new_avatar")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAvatarClick}
            disabled={isUploading}
            className="h-9 rounded-lg px-3 text-xs font-medium gap-2 transition-colors duration-150 cursor-pointer"
          >
            <Upload className="size-4" strokeWidth={1.5} />
            <span>Upload photo</span>
          </Button>
          {user?.image && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemoveAvatar}
              disabled={isUploading}
              className="h-9 rounded-lg px-3 text-xs font-medium text-destructive hover:bg-destructive/10 hover:text-destructive gap-2 transition-colors duration-150 cursor-pointer"
            >
              <Trash2 className="size-4" strokeWidth={1.5} />
              <span>Remove</span>
            </Button>
          )}
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
}
