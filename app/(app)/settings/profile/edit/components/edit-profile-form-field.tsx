"use client";

import type { UseFormRegisterReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface EditProfileFormFieldProps {
  label: string;
  icon: React.ElementType;
  registration: UseFormRegisterReturn;
  type?: string;
  disabled?: boolean;
  placeholder?: string;
  rightElement?: React.ReactNode;
  maxLength?: number;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export function EditProfileFormField({
  label,
  icon: Icon,
  registration,
  type = "text",
  disabled = false,
  placeholder = "",
  rightElement,
  maxLength,
  onKeyDown,
}: EditProfileFormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", disabled && "opacity-60")}>
      <label className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <Input
          disabled={disabled}
          type={type}
          placeholder={placeholder}
          maxLength={maxLength}
          onKeyDown={onKeyDown}
          {...registration}
          className="h-10 rounded-lg pr-10 bg-background border-border/70 text-sm font-normal transition-colors duration-150"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex size-4 items-center justify-center text-muted-foreground">
          {rightElement || <Icon size={16} strokeWidth={1.5} aria-hidden="true" />}
        </span>
      </div>
    </div>
  );
}
