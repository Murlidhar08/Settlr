"use client";

import Avatar, { type AvatarShape, type AvatarVariant } from "@winkfold/avatars";
import { cn } from "@/lib/utils";

interface WinkfoldAvatarProps {
  name?: string | null;
  className?: string;
  variant?: AvatarVariant;
  shape?: AvatarShape;
  interactive?: boolean;
}

/**
 * Deterministic animated SVG avatar powered by @winkfold/avatars,
 * rendered inside avatar fallbacks instead of plain text initials.
 */
export function WinkfoldAvatar({
  name,
  className,
  variant = "all",
  shape = "square",
  interactive = false,
}: WinkfoldAvatarProps) {
  const seed = name?.trim() || "User";

  return (
    <Avatar
      name={seed}
      variant={variant}
      shape={shape}
      interactive={interactive}
      embedStyles={false}
      className={cn("size-full block", className)}
    />
  );
}
