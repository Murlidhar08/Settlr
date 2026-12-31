import { UpdateSource } from "@/lib/generated/prisma/enums";
import type { SystemUpdateStatus, TriggerUpdateResult } from "@/types/admin-dashboard";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getAppConfig } from "../app-config";
import { APP, BRANCH, DEFAULT_REPO } from "../config/repo";
import {
  getLatestDokployDeploymentId,
  isDokployLogsConfigured,
} from "./dokploy-client";

const USER_AGENT = "Auth-Template-AutoUpdate/1.0";
const WEBHOOK_TIMEOUT_MS = 15_000;
const DEFAULT_VERSION = "0.0.1";

interface VersionCandidate {
  version: string;
  source: string;
  publishedAt?: string;
}

interface DockerAuthResponse {
  access_token?: string;
  token?: string;
}

interface DockerTagsResponse {
  results?: Array<{
    name?: string;
    last_updated?: string;
    tag_last_pushed?: string;
  }>;
}

interface GitHubContentResponse {
  content?: string;
  message?: string;
}

interface PackageJson {
  version?: string;
}

/** Convert a GitHub URL, SSH URL, or owner/repository value to owner/repository. */
export function normalizeRepo(value: string): string {
  const input = value.trim().replace(/^['"]|['"]$/g, "");
  const githubMatch = input.match(/github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?$/i);

  if (githubMatch) {
    return `${githubMatch[1]}/${githubMatch[2]}`;
  }

  const repositoryMatch = input.match(/^([^/]+)\/([^/.]+)$/);
  return repositoryMatch
    ? `${repositoryMatch[1]}/${repositoryMatch[2]}`
    : input.replace(/\.git$/, "");
}

/** Parse a version into its major, minor, and patch numbers. */
export function parseSemver(version: string): [number, number, number] {
  const cleanVersion = version.trim().replace(/^v/i, "").split(/[+-]/)[0];
  const [major = "0", minor = "0", patch = "0"] = cleanVersion.split(".");

  return [
    Number.parseInt(major, 10) || 0,
    Number.parseInt(minor, 10) || 0,
    Number.parseInt(patch, 10) || 0,
  ];
}

/** Return 1 when a is newer, -1 when older, and 0 when equal. */
export function compareSemver(a: string, b: string): number {
  const versionA = parseSemver(a);
  const versionB = parseSemver(b);

  for (let index = 0; index < 3; index += 1) {
    if (versionA[index] !== versionB[index]) {
      return versionA[index] > versionB[index] ? 1 : -1;
    }
  }

  return 0;
}

/** Read the installed application version from package.json. */
export function getLocalPackageVersion(): string {
  try {
    const packagePath = resolve(process.cwd(), "package.json");

    if (existsSync(packagePath)) {
      const packageJson = JSON.parse(readFileSync(packagePath, "utf8")) as PackageJson;
      return packageJson.version || DEFAULT_VERSION;
    }
  } catch {
    // Use the default version if package.json cannot be read.
  }

  return DEFAULT_VERSION;
}

function getGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "User-Agent": USER_AGENT,
    Accept: "application/vnd.github.v3+json",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

/** Read a version from the configured GitHub branch's package.json. */
async function checkGitHubUpdate(
  repository: string,
  errors: string[],
): Promise<VersionCandidate | null> {
  const packageUrl = `https://raw.githubusercontent.com/${repository}/${encodeURIComponent(BRANCH)}/package.json`;

  try {
    // Try the GitHub Contents API first (useful for private repositories).
    const contentsResponse = await fetch(
      `https://api.github.com/repos/${repository}/contents/package.json?ref=${encodeURIComponent(BRANCH)}`,
      { headers: getGitHubHeaders(), cache: "no-store" },
    );

    if (contentsResponse.ok) {
      const data = (await contentsResponse.json()) as GitHubContentResponse;

      if (data.content) {
        const packageJson = JSON.parse(
          Buffer.from(data.content, "base64").toString("utf8"),
        ) as PackageJson;

        if (packageJson.version) {
          return {
            version: String(packageJson.version).replace(/^v/i, "").trim(),
            source: `GitHub (${BRANCH}/package.json)`,
          };
        }
      }
    } else if (contentsResponse.status === 403) {
      const data = (await contentsResponse.json().catch(() => null)) as
        | GitHubContentResponse
        | null;

      errors.push(
        data?.message?.toLowerCase().includes("rate limit")
          ? "GitHub API rate limit exceeded (403)"
          : `GitHub API forbidden (403): ${data?.message || "Access denied"}`,
      );
    }

    // Fall back to raw.githubusercontent.com.
    const rawResponse = await fetch(packageUrl, {
      headers: process.env.GITHUB_TOKEN
        ? { "User-Agent": USER_AGENT, Authorization: `token ${process.env.GITHUB_TOKEN}` }
        : { "User-Agent": USER_AGENT },
      cache: "no-store",
    });

    if (rawResponse.ok) {
      const packageJson = (await rawResponse.json()) as PackageJson;

      if (packageJson.version) {
        return {
          version: String(packageJson.version).replace(/^v/i, "").trim(),
          source: `GitHub (${BRANCH}/package.json)`,
        };
      }
    }

    if (
      contentsResponse.status !== 404 &&
      rawResponse.status !== 404 &&
      errors.length === 0
    ) {
      errors.push(`GitHub package.json returned status ${rawResponse.status}`);
    }
  } catch (error) {
    errors.push(
      error instanceof Error ? error.message : "Failed to fetch GitHub package.json",
    );
  }

  return null;
}

/** Exchange a Docker Hub username and password/PAT for an access token. */
async function getDockerHubAuthToken(
  username: string,
  secret: string,
): Promise<string | null> {
  // A three-part value is already a JWT.
  if (secret.split(".").length === 3) {
    return secret;
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "User-Agent": USER_AGENT,
  };

  try {
    const tokenResponse = await fetch("https://hub.docker.com/v2/auth/token", {
      method: "POST",
      headers,
      body: JSON.stringify({ identifier: username, secret }),
      cache: "no-store",
    });

    if (tokenResponse.ok) {
      const data = (await tokenResponse.json()) as DockerAuthResponse;
      const token = data.access_token || data.token;

      if (token) return token;
    }

    // Keep compatibility with Docker Hub's legacy login endpoint.
    const loginResponse = await fetch("https://hub.docker.com/v2/users/login", {
      method: "POST",
      headers,
      body: JSON.stringify({ username, password: secret }),
      cache: "no-store",
    });

    if (loginResponse.ok) {
      const data = (await loginResponse.json()) as DockerAuthResponse;
      return data.token || null;
    }
  } catch {
    // The caller reports an authentication failure.
  }

  return null;
}

/** Read the newest semantic-version tag from the configured Docker Hub image. */
async function checkDockerHubUpdate(
  errors: string[],
): Promise<VersionCandidate | null> {
  const username = APP.DOCKER_USERNAME?.trim();
  const repository = APP.DOCKER_REPO?.trim();

  if (!repository) return null;

  const namespace = username || "library";
  const imageName = repository.replace(/^\/+|\/+$/g, "");
  const headers: Record<string, string> = {
    "User-Agent": USER_AGENT,
    Accept: "application/json",
  };

  const dockerToken = process.env.DOCKER_TOKEN?.trim();

  if (dockerToken) {
    if (username) {
      const token = await getDockerHubAuthToken(username, dockerToken);

      if (!token) {
        errors.push("Docker Hub authentication failed (invalid DOCKER_TOKEN or DOCKER_USERNAME)");
        return null;
      }

      headers.Authorization = `Bearer ${token}`;
    } else if (dockerToken.split(".").length === 3) {
      headers.Authorization = `Bearer ${dockerToken}`;
    }
  }

  try {
    const response = await fetch(
      `https://hub.docker.com/v2/repositories/${encodeURIComponent(namespace)}/${encodeURIComponent(imageName)}/tags?page_size=25`,
      { headers, cache: "no-store" },
    );

    if (!response.ok) {
      if (response.status !== 404) {
        errors.push(`Docker Hub returned status ${response.status}`);
      }
      return null;
    }

    const data = (await response.json()) as DockerTagsResponse;
    const candidates = (data.results || [])
      .filter((tag) => {
        const version = tag.name?.replace(/^v/i, "").trim();
        return Boolean(version && /^\d+(\.\d+)+/.test(version));
      })
      .map((tag): VersionCandidate => ({
        version: tag.name!.replace(/^v/i, "").trim(),
        source: "Docker Hub",
        publishedAt: tag.tag_last_pushed || tag.last_updated,
      }))
      .sort((a, b) => compareSemver(b.version, a.version));

    return candidates[0] || null;
  } catch (error) {
    errors.push(
      error instanceof Error ? error.message : "Failed to fetch Docker Hub tags",
    );
    return null;
  }
}

/** Check the configured update source: GitHub package.json or Docker Hub tags. */
export async function checkForUpdates(): Promise<SystemUpdateStatus> {
  const repository = normalizeRepo(DEFAULT_REPO);
  const currentVersion = getLocalPackageVersion();
  const hasWebhook = Boolean(process.env.UPDATE_WEBHOOK_URL?.trim());
  const hasDokployLogs = isDokployLogsConfigured();
  const { updateFrom } = await getAppConfig();
  const errors: string[] = [];

  // Only the selected source is checked.
  const candidate =
    updateFrom === UpdateSource.GITHUB_PACKAGE_JSON
      ? await checkGitHubUpdate(repository, errors)
      : await checkDockerHubUpdate(errors);

  if (candidate) {
    const comparison = compareSemver(candidate.version, currentVersion);

    return {
      currentVersion,
      latestVersion: comparison >= 0 ? candidate.version : currentVersion,
      hasUpdate: comparison > 0,
      publishedAt: candidate.publishedAt,
      checkedAt: new Date().toISOString(),
      hasWebhook,
      hasDokployLogs,
      source: candidate.source,
      updateFrom,
    };
  }

  const dockerImage = [APP.DOCKER_USERNAME?.trim(), APP.DOCKER_REPO?.trim()]
    .filter(Boolean)
    .join("/");

  const defaultError =
    updateFrom === UpdateSource.GITHUB_PACKAGE_JSON
      ? `Unable to retrieve package.json version from ${repository} (${BRANCH}).`
      : `Unable to retrieve version tags from Docker Hub (${dockerImage}).`;

  return {
    currentVersion,
    latestVersion: currentVersion,
    hasUpdate: false,
    checkedAt: new Date().toISOString(),
    hasWebhook,
    hasDokployLogs,
    updateFrom,
    error: errors[0] || defaultError,
  };
}

/** Trigger the configured deployment/update webhook. */
export async function triggerUpdateWebhook(): Promise<TriggerUpdateResult> {
  const webhookUrl = process.env.UPDATE_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    throw new Error(
      "Update webhook URL is not configured. Please set UPDATE_WEBHOOK_URL in your environment variables.",
    );
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(webhookUrl);
  } catch {
    throw new Error(
      "Configured UPDATE_WEBHOOK_URL is not a valid URL. Please check your environment variables.",
    );
  }

  const hasDokployLogs = isDokployLogsConfigured();
  const previousDeploymentId = hasDokployLogs
    ? await getLatestDokployDeploymentId()
    : null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
    });

    if (!response.ok) {
      const responseText = await response.text().catch(() => "");
      const details = responseText ? `: ${responseText.slice(0, 100)}` : "";

      throw new Error(
        `Update webhook returned error status ${response.status}${details}`,
      );
    }

    return {
      success: true,
      message: "Application update triggered successfully. Deployment started.",
      statusCode: response.status,
      previousDeploymentId,
      hasDokployLogs,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Update webhook request timed out after 15 seconds.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
