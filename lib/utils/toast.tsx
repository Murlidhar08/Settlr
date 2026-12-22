"use client";

import React from "react";
import { toast as sonnerToast, type ExternalToast } from "sonner";

type SmartToastType = "default" | "success" | "info" | "warning" | "error" | "loading";
type TitleInput = (() => React.ReactNode) | React.ReactNode;

interface ActiveToastEntry {
  id: string | number;
  count: number;
}

const activeToasts = new Map<string, ActiveToastEntry>();

const MIN_DURATION_MS = 4000;
const MAX_DURATION_MS = 12000;
const BASE_DURATION_MS = 3500;
const MS_PER_CHAR = 55;

function extractTextLength(node: React.ReactNode): number {
  if (node === null || node === undefined || typeof node === "boolean") {
    return 0;
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node).trim().length;
  }
  if (Array.isArray(node)) {
    return node.reduce((sum, item) => sum + extractTextLength(item), 0);
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractTextLength(node.props?.children);
  }
  return 0;
}

export function calculateToastDuration(
  type: SmartToastType,
  message: TitleInput,
  data?: ExternalToast
): number | undefined {
  if (data?.duration !== undefined) {
    return data.duration;
  }

  // Keep error notifications visible until explicitly closed by the user
  if (type === "error") {
    return Infinity;
  }

  if (type === "loading") {
    return undefined;
  }

  const resolvedMessage = typeof message === "function" ? undefined : message;
  const resolvedDescription =
    typeof data?.description === "function" ? undefined : data?.description;

  const totalChars =
    extractTextLength(resolvedMessage) + extractTextLength(resolvedDescription);

  if (totalChars === 0) {
    return MIN_DURATION_MS;
  }

  return Math.min(
    MAX_DURATION_MS,
    Math.max(MIN_DURATION_MS, BASE_DURATION_MS + totalChars * MS_PER_CHAR)
  );
}

function getDedupeKey(
  type: SmartToastType,
  message: TitleInput,
  data?: ExternalToast
): string | null {
  // Skip deduplication when caller supplies an explicit ID (e.g. loading -> result updates)
  if (data?.id !== undefined) {
    return null;
  }
  if (typeof message !== "string" && typeof message !== "number") {
    return null;
  }
  const desc = data?.description;
  if (desc !== undefined && typeof desc !== "string" && typeof desc !== "number") {
    return null;
  }
  return `${type}::${String(message)}::${desc !== undefined ? String(desc) : ""}`;
}

function renderMessageWithCount(message: string | number, count: number): React.ReactNode {
  if (count <= 1) {
    return message;
  }

  return (
    <span className="inline-flex items-center gap-2">
      <span>{message}</span>
      <span
        aria-label={`Repeated ${count} times`}
        className="inline-flex items-center justify-center rounded-full bg-foreground/12 px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums shrink-0"
      >
        ×{count}
      </span>
    </span>
  );
}

function dispatchSmartToast(
  type: SmartToastType,
  message: TitleInput,
  data?: ExternalToast
): string | number {
  const duration = calculateToastDuration(type, message, data);
  const dedupeKey = getDedupeKey(type, message, data);

  let resolvedId = data?.id;
  let renderedMessage: TitleInput = message;

  if (dedupeKey) {
    const existing = activeToasts.get(dedupeKey);
    const liveIds = new Set(sonnerToast.getToasts().map((t) => t.id));
    if (existing && (liveIds.size === 0 || liveIds.has(existing.id))) {
      existing.count += 1;
      resolvedId = existing.id;
      renderedMessage = renderMessageWithCount(
        message as string | number,
        existing.count
      );
    } else {
      const generatedId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      resolvedId = generatedId;
      activeToasts.set(dedupeKey, { id: generatedId, count: 1 });
    }
  }

  const cleanupEntry = () => {
    if (dedupeKey) {
      const current = activeToasts.get(dedupeKey);
      if (current && current.id === resolvedId) {
        activeToasts.delete(dedupeKey);
      }
    }
  };

  const mergedOptions: ExternalToast = {
    ...data,
    ...(resolvedId !== undefined ? { id: resolvedId } : {}),
    ...(duration !== undefined ? { duration } : {}),
    onDismiss: (t) => {
      cleanupEntry();
      data?.onDismiss?.(t);
    },
    onAutoClose: (t) => {
      cleanupEntry();
      data?.onAutoClose?.(t);
    },
  };

  switch (type) {
    case "success":
      return sonnerToast.success(renderedMessage, mergedOptions);
    case "info":
      return sonnerToast.info(renderedMessage, mergedOptions);
    case "warning":
      return sonnerToast.warning(renderedMessage, mergedOptions);
    case "error":
      return sonnerToast.error(renderedMessage, mergedOptions);
    case "loading":
      return sonnerToast.loading(renderedMessage, mergedOptions);
    default:
      return sonnerToast(renderedMessage, mergedOptions);
  }
}

function smartDismiss(id?: number | string) {
  if (id === undefined) {
    activeToasts.clear();
  } else {
    for (const [key, entry] of activeToasts.entries()) {
      if (entry.id === id) {
        activeToasts.delete(key);
        break;
      }
    }
  }
  return sonnerToast.dismiss(id);
}

type SmartToastFn = ((message: TitleInput, data?: ExternalToast) => string | number) & {
  success: typeof sonnerToast.success;
  info: typeof sonnerToast.info;
  warning: typeof sonnerToast.warning;
  error: typeof sonnerToast.error;
  loading: typeof sonnerToast.loading;
  message: typeof sonnerToast.message;
  custom: typeof sonnerToast.custom;
  promise: typeof sonnerToast.promise;
  dismiss: typeof sonnerToast.dismiss;
  getHistory: typeof sonnerToast.getHistory;
  getToasts: typeof sonnerToast.getToasts;
};

export const toast: SmartToastFn = Object.assign(
  (message: TitleInput, data?: ExternalToast) =>
    dispatchSmartToast("default", message, data),
  {
    success: (message: TitleInput, data?: ExternalToast) =>
      dispatchSmartToast("success", message, data),
    info: (message: TitleInput, data?: ExternalToast) =>
      dispatchSmartToast("info", message, data),
    warning: (message: TitleInput, data?: ExternalToast) =>
      dispatchSmartToast("warning", message, data),
    error: (message: TitleInput, data?: ExternalToast) =>
      dispatchSmartToast("error", message, data),
    loading: (message: TitleInput, data?: ExternalToast) =>
      dispatchSmartToast("loading", message, data),
    message: (message: TitleInput, data?: ExternalToast) =>
      dispatchSmartToast("default", message, data),
    custom: sonnerToast.custom,
    promise: sonnerToast.promise,
    dismiss: smartDismiss,
    getHistory: sonnerToast.getHistory,
    getToasts: sonnerToast.getToasts,
  }
);
