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
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { AlertTriangle, MessageSquareText } from "lucide-react";
import { createContext, ReactNode, useContext, useState } from "react";

type PromptOptions = {
  title?: string;
  description?: string;
  placeholder?: string;
  initialValue?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
};

type PromptContextType = {
  prompt: (options?: PromptOptions) => Promise<string | null>;
};

const PromptContext = createContext<PromptContextType | null>(null);

export function PromptProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [options, setOptions] = useState<PromptOptions>({});
  const [resolver, setResolver] = useState<
    ((value: string | null) => void) | null
  >(null);

  const promptUser = (opts: PromptOptions = {}) => {
    setOptions(opts);
    setValue(opts.initialValue ?? "");
    setOpen(true);

    return new Promise<string | null>((resolve) => {
      setResolver(() => resolve);
    });
  };

  const handleCancel = () => {
    setOpen(false);
    resolver?.(null);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    resolver?.(value);
  };

  const isDestructive = Boolean(options.destructive);

  return (
    <PromptContext.Provider value={{ prompt: promptUser }}>
      {children}

      <AlertDialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) handleCancel();
        }}
      >
        <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md max-h-[calc(100dvh-2rem)] p-0 overflow-hidden rounded-xl border border-border/80 bg-card shadow-lg gap-0">
          <form
            onSubmit={handleConfirm}
            className="flex flex-col max-h-[calc(100dvh-2rem)] min-h-0"
          >
            <div className="p-6 overflow-y-auto flex-1 min-h-0 space-y-4">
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
                    <MessageSquareText className="size-5" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </div>

                <AlertDialogHeader className="flex-1 min-w-0 gap-1.5 text-left place-items-start sm:text-left">
                  <AlertDialogTitle className="text-base font-medium text-foreground">
                    {options.title ?? "Enter value"}
                  </AlertDialogTitle>
                  {options.description && (
                    <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed text-left">
                      {options.description}
                    </AlertDialogDescription>
                  )}
                </AlertDialogHeader>
              </div>

              <Input
                autoFocus
                placeholder={options.placeholder ?? "Type here"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="h-10 rounded-lg border-border/80 bg-background text-sm transition-colors duration-150"
              />
            </div>

            <AlertDialogFooter className="sticky bottom-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-border/70 bg-muted/30 px-6 py-4 shrink-0">
              <AlertDialogCancel
                type="button"
                onClick={handleCancel}
                className="h-9 w-full sm:w-auto rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
              >
                {options.cancelText ?? "Cancel"}
              </AlertDialogCancel>

              <AlertDialogAction
                type="submit"
                className={cn(
                  "h-9 w-full sm:w-auto rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer",
                  isDestructive
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
              >
                {options.confirmText ?? "Submit"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </PromptContext.Provider>
  );
}

export function usePrompt() {
  const ctx = useContext(PromptContext);

  if (!ctx) {
    throw new Error("usePrompt must be used inside PromptProvider");
  }

  return ctx.prompt;
}
