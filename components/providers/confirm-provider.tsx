"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { AlertTriangle, HelpCircle } from "lucide-react";
import { createContext, ReactNode, useContext, useState } from "react";

type ConfirmOptions = {
  title?: string;
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
};

type ConfirmContextType = {
  confirm: (options?: ConfirmOptions) => Promise<boolean>;
};

function parseFormattedText(text: string): ReactNode {
  const tokens = text.split(/(<\/?(?:strong|b|i|em)(?:\s[^>]*)?>)/gi);
  if (tokens.length === 1) {
    return text;
  }

  let isBold = false;
  let isItalic = false;

  return tokens.map((token, index) => {
    const isOpeningTag = /^<(strong|b|i|em)(?:\s[^>]*)?>$/i.test(token);
    const isClosingTag = /^<\/(strong|b|i|em)>$/i.test(token);

    if (isOpeningTag) {
      const tag = token.replace(/<([a-z]+)[\s\S]*>/i, "$1").toLowerCase();
      if (tag === "strong" || tag === "b") isBold = true;
      if (tag === "i" || tag === "em") isItalic = true;
      return null;
    }

    if (isClosingTag) {
      const tag = token.replace(/<\/([a-z]+)>/i, "$1").toLowerCase();
      if (tag === "strong" || tag === "b") isBold = false;
      if (tag === "i" || tag === "em") isItalic = false;
      return null;
    }

    if (!token) return null;

    if (isBold && isItalic) {
      return (
        <strong key={index} className="font-medium text-foreground italic">
          {token}
        </strong>
      );
    }
    if (isBold) {
      return (
        <strong key={index} className="font-medium text-foreground">
          {token}
        </strong>
      );
    }
    if (isItalic) {
      return (
        <em key={index} className="italic text-foreground/90">
          {token}
        </em>
      );
    }
    return token;
  });
}

const ConfirmContext = createContext<ConfirmContextType | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions>({});
  const [resolver, setResolver] = useState<((value: boolean) => void) | null>(
    null
  );

  const confirm = (opts: ConfirmOptions = {}) => {
    setOptions(opts);
    setOpen(true);

    return new Promise<boolean>((resolve) => {
      setResolver(() => resolve);
    });
  };

  const handleCancel = () => {
    setOpen(false);
    resolver?.(false);
  };

  const handleConfirm = () => {
    setOpen(false);
    resolver?.(true);
  };

  const isDestructive = Boolean(options.destructive);

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}

      <AlertDialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) handleCancel();
        }}
      >
        <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md max-h-[calc(100dvh-2rem)] p-0 flex flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-lg gap-0">
          <div className="p-6 overflow-y-auto flex-1 min-h-0">
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-lg border",
                  isDestructive
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                    : "bg-primary/10 border-primary/20 text-primary"
                )}
              >
                {isDestructive ? (
                  <AlertTriangle className="size-5" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <HelpCircle className="size-5" strokeWidth={1.5} aria-hidden="true" />
                )}
              </div>

              <AlertDialogHeader className="flex-1 min-w-0 gap-1.5 text-left place-items-start sm:text-left">
                <AlertDialogTitle className="text-base font-medium text-foreground">
                  {options.title ?? "Confirm action"}
                </AlertDialogTitle>
                {options.description && (
                  <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed text-left">
                    {typeof options.description === "string"
                      ? parseFormattedText(options.description)
                      : options.description}
                  </AlertDialogDescription>
                )}
              </AlertDialogHeader>
            </div>
          </div>

          <AlertDialogFooter className="sticky bottom-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-border/70 bg-muted/30 px-6 py-4 shrink-0">
            <AlertDialogCancel
              onClick={handleCancel}
              className="h-9 w-full sm:w-auto rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
            >
              {options.cancelText ?? "Cancel"}
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleConfirm}
              className={cn(
                "h-9 w-full sm:w-auto rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer",
                isDestructive
                  ? "bg-rose-600 text-white hover:bg-rose-700"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              {options.confirmText
                ? options.confirmText
                : isDestructive
                  ? "Delete"
                  : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);

  if (!ctx) {
    throw new Error("useConfirm must be used inside ConfirmProvider");
  }

  return ctx.confirm;
}
