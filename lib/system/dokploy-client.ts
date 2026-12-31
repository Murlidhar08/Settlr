import type {
  DokployDeploymentLogsResult,
  DokployDeploymentRecord,
} from "@/types/admin-dashboard";

const DOKPLOY_TIMEOUT_MS = 10_000;
const MAX_LOG_CHARS = 250_000;

interface DokployConfig {
  baseUrl: string | null;
  apiKey: string | null;
  applicationId: string | null;
  composeId: string | null;
}

interface RawDokployDeployment {
  deploymentId?: string;
  id?: string;
  title?: string | null;
  description?: string | null;
  status?: string | null;
  logPath?: string | null;
  errorMessage?: string | null;
  applicationId?: string | null;
  composeId?: string | null;
  createdAt?: string | null;
  startedAt?: string | null;
  started_at?: string | null;
  finishedAt?: string | null;
  finished_at?: string | null;
}

function resolveDokployBaseUrl(): string | null {
  const explicitUrl = process.env.DOKPLOY_URL?.trim();
  if (explicitUrl) {
    try {
      const parsed = new URL(explicitUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return explicitUrl.replace(/\/+$/, "");
      }
    } catch {
      return null;
    }
    return null;
  }

  const webhookUrl = process.env.UPDATE_WEBHOOK_URL?.trim();
  if (!webhookUrl) return null;

  try {
    const parsed = new URL(webhookUrl);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.origin;
    }
  } catch {
    return null;
  }

  return null;
}

function getDokployConfig(): DokployConfig {
  return {
    baseUrl: resolveDokployBaseUrl(),
    apiKey: process.env.DOKPLOY_API_KEY?.trim() || null,
    applicationId: process.env.DOKPLOY_APPLICATION_ID?.trim() || null,
    composeId: process.env.DOKPLOY_COMPOSE_ID?.trim() || null,
  };
}

export function isDokployLogsConfigured(): boolean {
  const config = getDokployConfig();
  return Boolean(
    config.baseUrl &&
      config.apiKey &&
      (config.applicationId || config.composeId)
  );
}

function stripAnsi(text: string): string {
  // Remove standard ANSI CSI and OSC escape codes for clean terminal rendering
  return text
    .replace(/\u001b\[[0-9;?]*[ -/]*[@-~]/g, "")
    .replace(/\u001b\][^\u0007]*(\u0007|\u001b\\)/g, "");
}

function normalizeDeployment(raw: RawDokployDeployment): DokployDeploymentRecord | null {
  const deploymentId = raw.deploymentId || raw.id;
  if (!deploymentId) return null;

  return {
    deploymentId: String(deploymentId),
    title: raw.title?.trim() || "Deployment",
    description: raw.description ?? null,
    status: (raw.status || "queued").toLowerCase(),
    logPath: raw.logPath ?? null,
    errorMessage: raw.errorMessage ?? null,
    applicationId: raw.applicationId ?? null,
    composeId: raw.composeId ?? null,
    createdAt: raw.createdAt ?? null,
    startedAt: raw.startedAt ?? raw.started_at ?? null,
    finishedAt: raw.finishedAt ?? raw.finished_at ?? null,
  };
}

async function dokployFetch(
  url: string,
  apiKey: string
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DOKPLOY_TIMEOUT_MS);

  try {
    return await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json, text/plain, */*",
        "x-api-key": apiKey,
      },
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function parseDeploymentsPayload(payload: unknown): DokployDeploymentRecord[] {
  const listCandidate = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && Array.isArray((payload as { data?: unknown }).data)
      ? (payload as { data: unknown[] }).data
      : payload &&
          typeof payload === "object" &&
          Array.isArray((payload as { deployments?: unknown }).deployments)
        ? (payload as { deployments: unknown[] }).deployments
        : [];

  return listCandidate
    .map((item) =>
      item && typeof item === "object"
        ? normalizeDeployment(item as RawDokployDeployment)
        : null
    )
    .filter((item): item is DokployDeploymentRecord => Boolean(item))
    .sort((a, b) => {
      const timeA = a.createdAt ? Date.parse(a.createdAt) : 0;
      const timeB = b.createdAt ? Date.parse(b.createdAt) : 0;
      if (Number.isFinite(timeA) && Number.isFinite(timeB) && timeA !== timeB) {
        return timeB - timeA;
      }
      return 0;
    });
}

async function fetchDeploymentsList(
  config: DokployConfig
): Promise<{ deployments: DokployDeploymentRecord[]; error?: string }> {
  if (!config.baseUrl || !config.apiKey) {
    return { deployments: [], error: "Dokploy URL or API key is missing." };
  }

  const candidateUrls: string[] = [];
  if (config.applicationId) {
    const encodedId = encodeURIComponent(config.applicationId);
    candidateUrls.push(
      `${config.baseUrl}/api/deployment.all?applicationId=${encodedId}`,
      `${config.baseUrl}/api/deployment.allByType?id=${encodedId}&type=application`
    );
  } else if (config.composeId) {
    const encodedId = encodeURIComponent(config.composeId);
    candidateUrls.push(
      `${config.baseUrl}/api/deployment.allByCompose?composeId=${encodedId}`,
      `${config.baseUrl}/api/deployment.allByType?id=${encodedId}&type=compose`
    );
  }

  let lastError = "Failed to fetch deployments from Dokploy.";

  for (const url of candidateUrls) {
    try {
      const response = await dokployFetch(url, config.apiKey);

      if (response.ok) {
        const json = (await response.json().catch(() => null)) as unknown;
        return { deployments: parseDeploymentsPayload(json) };
      }

      if (response.status === 401 || response.status === 403) {
        return {
          deployments: [],
          error: `Dokploy authentication failed (${response.status}). Check DOKPLOY_API_KEY.`,
        };
      }

      lastError = `Dokploy returned HTTP ${response.status} while listing deployments.`;
      if (response.status !== 404 && response.status !== 400) {
        break;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        lastError = "Dokploy request timed out while listing deployments.";
      } else {
        lastError =
          error instanceof Error
            ? error.message
            : "Unable to reach Dokploy API.";
      }
      break;
    }
  }

  return { deployments: [], error: lastError };
}

function extractLogsText(rawText: string, contentType: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return "";

  if (
    contentType.includes("application/json") ||
    trimmed.startsWith("{") ||
    trimmed.startsWith('"') ||
    trimmed.startsWith("[")
  ) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (typeof parsed === "string") return parsed;
      if (Array.isArray(parsed)) {
        return parsed.map((line) => (typeof line === "string" ? line : JSON.stringify(line))).join("\n");
      }
      if (parsed && typeof parsed === "object") {
        const obj = parsed as Record<string, unknown>;
        if (typeof obj.logs === "string") return obj.logs;
        if (typeof obj.log === "string") return obj.log;
        if (typeof obj.content === "string") return obj.content;
        if (typeof obj.data === "string") return obj.data;
        if (Array.isArray(obj.lines)) {
          return obj.lines.map((line) => String(line)).join("\n");
        }
      }
    } catch {
      // Fall back to raw text
    }
  }

  return rawText;
}

async function fetchDeploymentLogOutput(
  config: DokployConfig,
  deploymentId: string
): Promise<{ logs: string; source: "readLogs" | "none"; error?: string }> {
  if (!config.baseUrl || !config.apiKey) {
    return { logs: "", source: "none" };
  }

  const encodedId = encodeURIComponent(deploymentId);
  const candidateUrls = [
    `${config.baseUrl}/api/deployment.readLogs?deploymentId=${encodedId}`,
    `${config.baseUrl}/api/deployment.readLogs?deploymentId=${encodedId}&tail=500`,
  ];

  let lastError: string | undefined;

  for (const url of candidateUrls) {
    try {
      const response = await dokployFetch(url, config.apiKey);

      if (response.ok) {
        const contentType = response.headers.get("content-type") || "";
        const rawText = await response.text();
        const cleaned = stripAnsi(extractLogsText(rawText, contentType));
        const truncated =
          cleaned.length > MAX_LOG_CHARS
            ? `...[earlier output truncated]\n${cleaned.slice(-MAX_LOG_CHARS)}`
            : cleaned;
        return { logs: truncated, source: "readLogs" };
      }

      if (response.status === 401 || response.status === 403) {
        return {
          logs: "",
          source: "none",
          error: `Dokploy denied log access (${response.status}). Check DOKPLOY_API_KEY permissions.`,
        };
      }

      if (response.status === 404 || response.status === 405) {
        lastError =
          "This Dokploy version does not expose /api/deployment.readLogs. Update Dokploy to stream build logs.";
        continue;
      }

      lastError = `Dokploy returned HTTP ${response.status} while reading logs.`;
      break;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        lastError = "Dokploy request timed out while reading logs.";
      } else {
        lastError =
          error instanceof Error
            ? error.message
            : "Failed to read deployment logs from Dokploy.";
      }
      break;
    }
  }

  return { logs: "", source: "none", error: lastError };
}

/** Snapshot the newest deployment ID before firing the update webhook. */
export async function getLatestDokployDeploymentId(): Promise<string | null> {
  if (!isDokployLogsConfigured()) return null;

  try {
    const config = getDokployConfig();
    const { deployments } = await fetchDeploymentsList(config);
    return deployments[0]?.deploymentId ?? null;
  } catch {
    return null;
  }
}

/** Fetch Dokploy deployment history and output logs for a specific or latest deployment. */
export async function getDokployDeploymentLogs(options?: {
  deploymentId?: string;
  previousDeploymentId?: string | null;
}): Promise<DokployDeploymentLogsResult> {
  const fetchedAt = new Date().toISOString();
  const config = getDokployConfig();

  if (!config.baseUrl || !config.apiKey || (!config.applicationId && !config.composeId)) {
    return {
      configured: false,
      deployment: null,
      deployments: [],
      logs: "",
      logSource: "none",
      fetchedAt,
    };
  }

  const { deployments, error: listError } = await fetchDeploymentsList(config);
  if (listError) {
    return {
      configured: true,
      deployment: null,
      deployments: [],
      logs: "",
      logSource: "none",
      error: listError,
      fetchedAt,
    };
  }

  let selected: DokployDeploymentRecord | null = null;
  let waitingForNewDeployment = false;

  if (options?.deploymentId) {
    selected =
      deployments.find((d) => d.deploymentId === options.deploymentId) ?? null;
  } else if (options?.previousDeploymentId) {
    const newest = deployments[0] ?? null;
    if (newest && newest.deploymentId !== options.previousDeploymentId) {
      selected = newest;
    } else {
      waitingForNewDeployment = true;
    }
  } else {
    selected = deployments[0] ?? null;
  }

  if (!selected) {
    return {
      configured: true,
      deployment: null,
      deployments: deployments.slice(0, 15),
      logs: "",
      logSource: "none",
      waitingForNewDeployment,
      fetchedAt,
    };
  }

  const { logs, source, error: logsError } = await fetchDeploymentLogOutput(
    config,
    selected.deploymentId
  );

  const combinedLogs =
    logs ||
    (selected.errorMessage ? `Error: ${stripAnsi(selected.errorMessage)}` : "");

  return {
    configured: true,
    deployment: selected,
    deployments: deployments.slice(0, 15),
    logs: combinedLogs,
    logSource: source,
    waitingForNewDeployment: false,
    error: logsError,
    fetchedAt,
  };
}
