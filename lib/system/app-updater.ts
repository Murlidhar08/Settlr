import { UpdateSource } from "@/lib/generated/prisma/enums";
import type { SystemUpdateStatus, TriggerUpdateResult } from "@/types/admin-dashboard";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getAppConfig } from "../app-config";
import { APP, BRANCH, DEFAULT_REPO } from "../config/repo";

/**
 * Normalizes any GitHub repo string (full URL, git@ URL, or owner/repo) to 'owner/repo'.
 */
export function normalizeRepo(rawInput: string): string {
  const trimmed = rawInput.trim().replace(/^['"]|['"]$/g, "");
  const match = trimmed.match(/github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?$/i);
  if (match) {
    return `${match[1]}/${match[2]}`;
  }
  const simpleMatch = trimmed.match(/^([^/]+)\/([^/.]+)$/);
  if (simpleMatch) {
    return `${simpleMatch[1]}/${simpleMatch[2]}`;
  }
  return trimmed.replace(/\.git$/, "");
}

/**
 * Parses a semver string into [major, minor, patch] numbers.
 */
export function parseSemver(v: string): [number, number, number] {
  if (!v) return [0, 0, 0];
  const clean = v.replace(/^v/, "").trim().split("-")[0].split("+")[0];
  const parts = clean.split(".").map((n) => parseInt(n, 10) || 0);
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

/**
 * Compares two semver strings a and b.
 * Returns:
 *   1 if a > b (a is newer than b)
 *  -1 if a < b (a is older than b)
 *   0 if a === b (equal versions)
 */
export function compareSemver(a: string, b: string): number {
  const [aMajor, aMinor, aPatch] = parseSemver(a);
  const [bMajor, bMinor, bPatch] = parseSemver(b);

  if (aMajor !== bMajor) return aMajor > bMajor ? 1 : -1;
  if (aMinor !== bMinor) return aMinor > bMinor ? 1 : -1;
  if (aPatch !== bPatch) return aPatch > bPatch ? 1 : -1;
  return 0;
}

/**
 * Reads local package.json version.
 */
export function getLocalPackageVersion(): string {
  try {
    const pkgPath = resolve(process.cwd(), "package.json");
    if (existsSync(pkgPath)) {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
      return pkg.version || "0.0.1";
    }
  } catch {
    // fallback
  }
  return "0.0.1";
}

interface VersionCandidate {
  version: string;
  source: string;
  publishedAt?: string;
}

/**
 * Normalizes a Docker image reference into 'namespace/repository' for Docker Hub API.
 * Official single-segment images (e.g. "nginx") map to "library/nginx".
 */
function normalizeDockerImage(rawImage: string): { namespace: string; repository: string } | null {
  const cleaned = rawImage
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/^https?:\/\/hub\.docker\.com\/r\//i, "")
    .split(":")[0]
    .replace(/^\/+|\/+$/g, "");

  if (!cleaned) return null;

  const parts = cleaned.split("/").filter(Boolean);
  if (parts.length === 1) {
    return { namespace: "library", repository: parts[0] };
  }
  if (parts.length >= 2) {
    return { namespace: parts[parts.length - 2], repository: parts[parts.length - 1] };
  }
  return null;
}

/**
 * Checks Docker Hub for the latest semver tag of the configured APP.DOCKER_IMAGE.
 * Returns null if no image is configured, image is not found, or no semver tags exist.
 */
async function checkDockerHubUpdate(
  errors: string[]
): Promise<VersionCandidate | null> {
  const rawImage = APP.DOCKER_IMAGE?.trim();
  if (!rawImage) return null;

  const parsed = normalizeDockerImage(rawImage);
  if (!parsed) return null;

  const dockerToken = process.env.DOCKER_TOKEN?.trim();
  const headers: Record<string, string> = {
    "User-Agent": "auth-template-AutoUpdate/1.0",
    Accept: "application/json",
  };

  if (dockerToken) {
    headers.Authorization = `Bearer ${dockerToken}`;
  }

  try {
    const res = await fetch(
      `https://hub.docker.com/v2/repositories/${encodeURIComponent(parsed.namespace)}/${encodeURIComponent(parsed.repository)}/tags?page_size=25`,
      { headers, cache: "no-store" }
    );

    if (!res.ok) {
      if (res.status !== 404) {
        errors.push(`Docker Hub returned status ${res.status}`);
      }
      return null;
    }

    const data = (await res.json()) as {
      results?: Array<{
        name?: string;
        last_updated?: string;
        tag_last_pushed?: string;
      }>;
    };

    const dockerCandidates: VersionCandidate[] = [];
    for (const tag of data.results || []) {
      const clean = tag.name?.replace(/^v/, "").trim();
      if (clean && /^\d+(\.\d+)+/.test(clean)) {
        dockerCandidates.push({
          version: clean,
          source: "Docker Hub",
          publishedAt: tag.tag_last_pushed || tag.last_updated,
        });
      }
    }

    if (dockerCandidates.length === 0) {
      return null;
    }

    dockerCandidates.sort((a, b) => compareSemver(b.version, a.version));
    return dockerCandidates[0];
  } catch (err) {
    errors.push(err instanceof Error ? err.message : "Failed to fetch Docker Hub tags");
    return null;
  }
}

/**
 * Checks remote package.json on the configured GitHub branch for the latest version.
 */
async function checkGitHubPackageJsonUpdate(
  repo: string,
  errors: string[]
): Promise<VersionCandidate | null> {
  const headers: Record<string, string> = {
    "User-Agent": "auth-template-AutoUpdate/1.0",
    Accept: "application/vnd.github.v3+json",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const contentsRes = await fetch(
      `https://api.github.com/repos/${repo}/contents/package.json?ref=${encodeURIComponent(BRANCH)}`,
      { headers, cache: "no-store" }
    );

    if (contentsRes.ok) {
      const data = await contentsRes.json();
      if (data?.content) {
        const decoded = Buffer.from(data.content, "base64").toString("utf8");
        const remotePkg = JSON.parse(decoded);
        if (remotePkg.version) {
          return {
            version: String(remotePkg.version).replace(/^v/, "").trim(),
            source: `GitHub (${BRANCH}/package.json)`,
          };
        }
      }
    } else if (contentsRes.status === 403) {
      const body = await contentsRes.json().catch(() => null);
      errors.push(
        body?.message?.includes("rate limit")
          ? "GitHub API rate limit exceeded (403)"
          : `GitHub API forbidden (403): ${body?.message || "Access denied"}`
      );
    }

    // Fallback to raw.githubusercontent.com
    const rawHeaders: Record<string, string> = {
      "User-Agent": "auth-template-AutoUpdate/1.0",
    };
    if (process.env.GITHUB_TOKEN) {
      rawHeaders.Authorization = `token ${process.env.GITHUB_TOKEN}`;
    }

    const rawPkgRes = await fetch(
      `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(BRANCH)}/package.json?t=${Date.now()}`,
      { headers: rawHeaders, cache: "no-store" }
    );

    if (rawPkgRes.ok) {
      const remotePkg = await rawPkgRes.json();
      if (remotePkg.version) {
        return {
          version: String(remotePkg.version).replace(/^v/, "").trim(),
          source: `GitHub (${BRANCH}/package.json)`,
        };
      }
    } else if (contentsRes.status !== 404 && rawPkgRes.status !== 404 && errors.length === 0) {
      errors.push(`GitHub package.json returned status ${rawPkgRes.status}`);
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : "Failed to fetch GitHub package.json");
  }

  return null;
}

/**
 * Checks for updates from the configured source in `app_config` (`update_from`),
 * supporting either Docker Hub tags (default) or GitHub's `package.json`.
 */
export async function checkForUpdates(): Promise<SystemUpdateStatus> {
  const repo = normalizeRepo(DEFAULT_REPO);
  const currentVersion = getLocalPackageVersion();
  const hasWebhook = Boolean(process.env.UPDATE_WEBHOOK_URL?.trim().length);
  const appConfig = await getAppConfig();
  const updateFrom = appConfig.updateFrom;

  const errors: string[] = [];

  const candidate =
    updateFrom === UpdateSource.GITHUB_PACKAGE_JSON
      ? await checkGitHubPackageJsonUpdate(repo, errors)
      : await checkDockerHubUpdate(errors);

  if (candidate) {
    const hasUpdate = compareSemver(candidate.version, currentVersion) > 0;
    const latestVersion =
      compareSemver(candidate.version, currentVersion) >= 0
        ? candidate.version
        : currentVersion;

    return {
      currentVersion,
      latestVersion,
      hasUpdate,
      publishedAt: candidate.publishedAt,
      checkedAt: new Date().toISOString(),
      hasWebhook,
      source: candidate.source,
      updateFrom,
    };
  }

  const defaultError =
    updateFrom === UpdateSource.GITHUB_PACKAGE_JSON
      ? `Unable to retrieve package.json version from ${repo} (${BRANCH}).`
      : `Unable to retrieve version tags from Docker Hub (${APP.DOCKER_IMAGE}).`;

  return {
    currentVersion,
    latestVersion: currentVersion,
    hasUpdate: false,
    checkedAt: new Date().toISOString(),
    hasWebhook,
    updateFrom,
    error: errors[0] || defaultError,
  };
}

/**
 * Triggers the update webhook URL to deploy or update the application.
 */
export async function triggerUpdateWebhook(): Promise<TriggerUpdateResult> {
  const webhookUrl = process.env.UPDATE_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    throw new Error("Update webhook URL is not configured. Please set UPDATE_WEBHOOK_URL in your environment variables.");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(webhookUrl);
  } catch {
    throw new Error("Configured UPDATE_WEBHOOK_URL is not a valid URL. Please check your environment variables.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(`Update webhook returned error status ${response.status}${errorText ? `: ${errorText.slice(0, 100)}` : ""}`);
    }

    return {
      success: true,
      message: "Application update triggered successfully. Deployment started.",
      statusCode: response.status,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      throw new Error("Update webhook request timed out after 15 seconds.");
    }
    throw error;
  }
}
