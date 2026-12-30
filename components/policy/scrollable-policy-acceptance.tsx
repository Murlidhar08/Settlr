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
      <div className="rounded-xl border border-border/70 bg-background overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2.5 bg-muted/40 border-b border-border/70 text-xs font-medium text-foreground">
          <ScrollText className="size-4 text-primary shrink-0" />
          <span>Privacy policy</span>
        </div>

        <div className="p-4 sm:p-5 divide-y divide-border/60 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          {sections.map((section, idx) => (
            <section key={section.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
              <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center size-5 rounded-md bg-primary/10 text-primary text-xs font-mono tabular-nums font-medium shrink-0">
                  {idx + 1}
                </span>
                {section.title}
              </h3>
              <div className="space-y-2 pl-7">{section.content}</div>
            </section>
          ))}
        </div>
      </div>

      {/* Acceptance Checkbox */}
      <div
        className={cn(
          "rounded-lg border p-4 transition-colors duration-150",
          checked ? "border-primary/40 bg-primary/5" : "border-border/70 bg-card"
        )}
      >
        <div className="flex items-start gap-3">
          <Checkbox
            id="accept-privacy-policy"
            checked={checked}
            onCheckedChange={(value) => onCheckedChange(Boolean(value))}
            className="mt-0.5 cursor-pointer"
          />
          <div className="space-y-1 flex-1">
            <Label
              htmlFor="accept-privacy-policy"
              className="text-sm font-medium leading-snug block cursor-pointer text-foreground"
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
