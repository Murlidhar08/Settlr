"use client";

import { ScrollText } from "lucide-react";
import type { LegalSection } from "@/app/(policy)/terms-and-services/components/legal-page-layout";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface ScrollablePolicyAcceptanceProps {
  sections: LegalSection[];
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  checkboxLabel?: string;
  helperText?: string;
  className?: string;
}

export function ScrollablePolicyAcceptance({
  sections,
  checked,
  onCheckedChange,
  checkboxLabel = "I have read and accept the Privacy Policy",
  helperText = "Please confirm that you have read and agree to the Privacy Policy above.",
  className,
}: ScrollablePolicyAcceptanceProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {/* Full-size Policy Container */}
      <div className="rounded-2xl border border-border/60 bg-muted/20 overflow-hidden shadow-xs">
        <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 border-b border-border/50 text-xs font-semibold text-foreground/80">
          <ScrollText className="w-4 h-4 text-primary" />
          <span>Privacy Policy</span>
        </div>

        <div className="p-4 sm:p-5 space-y-6 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          {sections.map((section, idx) => (
            <section key={section.id} className="space-y-2">
              <h3 className="font-bold text-foreground text-sm sm:text-base flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-primary/10 text-primary text-[11px] font-mono font-bold shrink-0">
                  {idx + 1}
                </span>
                {section.title}
              </h3>
              <div className="space-y-2 pl-7">{section.content}</div>
            </section>
          ))}
        </div>
      </div>

      {/* Acceptance Checkbox at Bottom */}
      <div
        className={cn(
          "rounded-2xl border p-4 transition-all duration-200",
          checked ? "border-primary/50 bg-primary/5" : "border-border bg-card"
        )}
      >
        <div className="flex items-start gap-3">
          <Checkbox
            id="accept-privacy-policy"
            checked={checked}
            onCheckedChange={(value) => onCheckedChange(Boolean(value))}
            className="mt-0.5 size-4.5 cursor-pointer"
          />
          <div className="space-y-1 flex-1">
            <Label
              htmlFor="accept-privacy-policy"
              className="text-sm font-semibold leading-snug block cursor-pointer text-foreground"
            >
              {checkboxLabel}
            </Label>
            <p className="text-xs text-muted-foreground">{helperText}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
