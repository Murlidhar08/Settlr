"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  Ban,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Loader2,
  RefreshCw,
  Terminal,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import type { DokployDeploymentLogsResult } from "@/types/admin-dashboard";

interface DeploymentLogsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data?: DokployDeploymentLogsResult;
  isLoading: boolean;
  isFetching: boolean;
  isReloading?: boolean;
  error?: string;
  onRefresh: () => void;
  onSelectDeployment: (deploymentId: string) => void;
}

function getStatusMeta(status?: string, waiting?: boolean) {
  if (waiting) {
    return {
      label: "Waiting",
      className:
        "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25",
      icon: Loader2,
      spin: true,
    };
  }

  switch (status?.toLowerCase()) {
    case "running":
      return {
        label: "Running",
        className:
          "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
        icon: Loader2,
        spin: true,
      };
    case "queued":
    case "idle":
      return {
        label: "Queued",
        className:
          "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25",
        icon: Clock,
        spin: false,
      };
    case "done":
    case "success":
      return {
        label: "Succeeded",
        className:
          "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
        icon: CheckCircle2,
        spin: false,
      };
    case "error":
    case "failed":
      return {
        label: "Failed",
        className:
          "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25",
        icon: XCircle,
        spin: false,
      };
    case "cancelled":
    case "canceled":
      return {
        label: "Cancelled",
        className:
          "bg-muted text-muted-foreground border-border/70",
        icon: Ban,
        spin: false,
      };
    default:
      return {
        label: status ? status.charAt(0).toUpperCase() + status.slice(1) : "Idle",
        className:
          "bg-muted text-muted-foreground border-border/70",
        icon: Terminal,
        spin: false,
      };
  }
}

function getLogLineClass(line: string): string {
  const lower = line.toLowerCase();
  if (
    /\b(error|failed|fatal|exception|err!|exit code [1-9])\b/.test(lower)
  ) {
    return "text-rose-300 bg-rose-500/10";
  }
  if (/\b(warn|warning|deprecated)\b/.test(lower)) {
    return "text-amber-300";
  }
  if (
    /\b(done|success|succeeded|completed|built|healthy|ready)\b/.test(lower) ||
    line.trimStart().startsWith("✓")
  ) {
    return "text-emerald-300";
  }
  if (/^(#+\s|step \d|===|--->|\[.*?\])/i.test(line.trimStart())) {
    return "text-sky-300";
  }
  return "text-[#e4e6ec]";
}

function formatTimestamp(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
}

export function DeploymentLogsDialog({
  open,
  onOpenChange,
  data,
  isLoading,
  isFetching,
  isReloading = false,
  error,
  onRefresh,
  onSelectDeployment,
}: DeploymentLogsDialogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => {
    if (!data?.logs) return [];
    return data.logs.split(/\r?\n/);
  }, [data?.logs]);

  const deployment = data?.deployment ?? null;
  const deployments = data?.deployments ?? [];
  const waiting = Boolean(data?.waitingForNewDeployment);
  const statusMeta = getStatusMeta(deployment?.status, waiting);
  const StatusIcon = statusMeta.icon;

  const isLive =
    waiting ||
    deployment?.status === "running" ||
    deployment?.status === "queued" ||
    deployment?.status === "idle";

  const deploymentItems = useMemo(
    () =>
      deployments.map((d) => ({
        value: d.deploymentId,
        label: `${d.title} (${d.status})`,
      })),
    [deployments]
  );

  useEffect(() => {
    if (!open || !autoScroll || !scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [open, autoScroll, lines.length]);

  useEffect(() => {
    if (open) {
      setAutoScroll(true);
      setCopied(false);
    }
  }, [open]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setAutoScroll(distanceFromBottom < 48);
  };

  const scrollToBottom = () => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
    setAutoScroll(true);
  };

  const handleCopy = async () => {
    if (!data?.logs) return;
    try {
      await navigator.clipboard.writeText(data.logs);
      setCopied(true);
      toast.success("Deployment logs copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Failed to copy logs");
    }
  };

  const handleDownload = () => {
    if (!data?.logs) return;
    const filename = `dokploy-${deployment?.deploymentId || "deployment"}.log`;
    const blob = new Blob([data.logs], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[calc(100vw-1.5rem)] max-w-4xl max-h-[calc(100dvh-2rem)] p-0 gap-0 overflow-hidden rounded-xl border border-border/80 bg-card shadow-xl flex flex-col"
      >
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-border/70 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
              <Terminal className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <DialogTitle className="text-base font-semibold text-foreground leading-tight">
                  Deployment logs
                </DialogTitle>
                {(deployment || waiting) && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-medium",
                      statusMeta.className
                    )}
                  >
                    <StatusIcon
                      className={cn("size-3", statusMeta.spin && "animate-spin")}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {statusMeta.label}
                  </span>
                )}
              </div>
              <DialogDescription className="text-xs text-muted-foreground truncate">
                {waiting
                  ? "Waiting for Dokploy to create the new deployment"
                  : deployment?.title || "Dokploy build and deployment output"}
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onOpenChange(false)}
            aria-label="Close deployment logs"
            className="rounded-lg text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
          >
            <X className="size-4" strokeWidth={1.75} />
          </Button>
        </div>

        {/* Metadata & Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-2.5 bg-muted/30 border-b border-border/70 shrink-0">
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            {deployments.length > 1 && (
              <Select
                items={deploymentItems}
                value={deployment?.deploymentId ?? ""}
                onValueChange={(val) => {
                  if (val) onSelectDeployment(String(val));
                }}
              >
                <SelectTrigger className="h-8 w-full sm:w-56 rounded-lg bg-card border-border/80 text-xs font-mono">
                  <SelectValue placeholder="Select deployment" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/80 shadow-md">
                  {deploymentItems.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                      className="rounded-lg text-xs font-mono"
                    >
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {deployment && (
              <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-muted-foreground min-w-0">
                <span className="truncate max-w-44">
                  id:{deployment.deploymentId.slice(0, 12)}
                </span>
                <span className="hidden md:inline">
                  {formatTimestamp(deployment.startedAt || deployment.createdAt)}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isFetching}
              aria-label="Refresh deployment logs"
              className="h-8 px-2.5 rounded-lg text-xs font-medium gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={cn("size-3.5", isFetching && "animate-spin text-primary")}
                strokeWidth={1.5}
              />
              <span className="hidden sm:inline">Refresh</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              disabled={!data?.logs}
              aria-label="Copy deployment logs"
              className="h-8 px-2.5 rounded-lg text-xs font-medium gap-1.5 cursor-pointer"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
              ) : (
                <Copy className="size-3.5" strokeWidth={1.5} />
              )}
              <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={!data?.logs}
              aria-label="Download deployment logs"
              className="h-8 px-2.5 rounded-lg text-xs font-medium gap-1.5 cursor-pointer"
            >
              <Download className="size-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Download</span>
            </Button>
          </div>
        </div>

        {/* Terminal Viewport */}
        <div className="relative flex-1 min-h-72 max-h-[60dvh] bg-[#0d0e11] text-[#e4e6ec] overflow-hidden flex flex-col">
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            role="log"
            aria-live="polite"
            aria-label="Dokploy deployment output"
            className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed selection:bg-primary/40"
          >
            {isLoading ? (
              <div className="h-full min-h-56 flex flex-col items-center justify-center gap-2.5 text-[#9ca3af]">
                <Loader2 className="size-5 animate-spin text-violet-400" strokeWidth={1.75} />
                <span>Connecting to Dokploy...</span>
              </div>
            ) : error ? (
              <div className="h-full min-h-56 flex flex-col items-center justify-center text-center gap-3 px-6">
                <AlertTriangle className="size-6 text-rose-400" strokeWidth={1.5} />
                <div className="space-y-1 max-w-md">
                  <p className="text-sm font-medium text-rose-300">
                    Unable to load deployment logs
                  </p>
                  <p className="text-xs text-[#9ca3af]">{error}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onRefresh}
                  className="h-8 rounded-lg bg-white/5 border-white/15 text-white hover:bg-white/10 cursor-pointer"
                >
                  Retry
                </Button>
              </div>
            ) : data && !data.configured ? (
              <div className="h-full min-h-56 flex flex-col items-start justify-center max-w-lg mx-auto gap-3 px-4">
                <div className="flex items-center gap-2 text-amber-300 font-medium text-sm">
                  <AlertTriangle className="size-4 shrink-0" strokeWidth={1.5} />
                  <span>Dokploy log API is not configured</span>
                </div>
                <p className="text-xs text-[#a1a1aa] leading-relaxed">
                  The update webhook ran, but live log streaming requires your Dokploy API credentials in server environment variables:
                </p>
                <pre className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-[#e4e6ec] overflow-x-auto">
{`DOKPLOY_URL=https://your-dokploy.example.com
DOKPLOY_API_KEY=your-api-key
# Set one matching your service:
DOKPLOY_APPLICATION_ID=your-app-id
DOKPLOY_COMPOSE_ID=your-compose-id`}
                </pre>
              </div>
            ) : data?.error && !lines.length ? (
              <div className="h-full min-h-56 flex flex-col items-center justify-center text-center gap-3 px-6">
                <AlertTriangle className="size-6 text-amber-400" strokeWidth={1.5} />
                <div className="space-y-1 max-w-md">
                  <p className="text-sm font-medium text-amber-300">
                    Log stream unavailable
                  </p>
                  <p className="text-xs text-[#a1a1aa]">{data.error}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onRefresh}
                  className="h-8 rounded-lg bg-white/5 border-white/15 text-white hover:bg-white/10 cursor-pointer"
                >
                  Retry
                </Button>
              </div>
            ) : waiting ? (
              <div className="h-full min-h-56 flex flex-col items-center justify-center gap-2.5 text-[#a1a1aa]">
                <Loader2 className="size-5 animate-spin text-sky-400" strokeWidth={1.75} />
                <span className="text-[#e4e6ec]">
                  Waiting for Dokploy to start the new deployment...
                </span>
                <span className="text-xs text-[#71717a]">
                  Polling automatically every 2.5s
                </span>
              </div>
            ) : !lines.length ? (
              <div className="h-full min-h-56 flex flex-col items-center justify-center gap-2 text-[#a1a1aa]">
                <Terminal className="size-5 text-[#71717a]" strokeWidth={1.5} />
                <span>
                  {isLive
                    ? "Deployment started. Waiting for first log line..."
                    : "No log output returned for this deployment."}
                </span>
              </div>
            ) : (
              <div className="space-y-px min-w-max">
                {lines.map((line, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex gap-4 px-2 py-0.5 rounded-sm",
                      getLogLineClass(line)
                    )}
                  >
                    <span className="w-9 shrink-0 text-right text-[#52525b] select-none tabular-nums">
                      {index + 1}
                    </span>
                    <span className="whitespace-pre">{line || " "}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {!autoScroll && lines.length > 0 && (
            <button
              type="button"
              onClick={scrollToBottom}
              className="absolute bottom-3 right-4 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1d2026] border border-white/15 text-xs font-medium text-[#e4e6ec] shadow-md hover:bg-[#272b33] transition-colors cursor-pointer"
            >
              <ArrowDown className="size-3.5" strokeWidth={1.75} />
              Jump to bottom
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3 border-t border-border/70 bg-card shrink-0">
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-muted-foreground">
            <span>{lines.length} {lines.length === 1 ? "line" : "lines"}</span>
            {data?.configured && !isReloading && (
              <span>
                {isLive ? "Auto-refreshing · 2.5s" : "Stream stopped"}
              </span>
            )}
            {isReloading && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <Loader2 className="size-3.5 animate-spin" strokeWidth={1.75} />
                Reloading app...
              </span>
            )}
            {data?.error && lines.length > 0 && (
              <span className="text-amber-700 dark:text-amber-400 truncate max-w-64">
                {data.error}
              </span>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-9 px-4 rounded-lg text-xs font-medium self-end sm:self-auto cursor-pointer"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
