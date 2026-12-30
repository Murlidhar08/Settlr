import { APP } from "@/lib/config/repo";
import { envServer } from "@/lib/env.server";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

async function getRequestBaseUrl(): Promise<string> {
  const fallback = envServer.BETTER_AUTH_URL.replace(/\/+$/, "");

  try {
    const reqHeaders = await headers();
    const forwardedHost = reqHeaders.get("x-forwarded-host")?.split(",")[0]?.trim();
    const host = forwardedHost || reqHeaders.get("host")?.split(",")[0]?.trim();
    if (!host) return fallback;

    const forwardedProto = reqHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const isLocalHost = /^(localhost|127\.0\.0\.1|\[\:\:1\])(:\d+)?$/i.test(host);
    const proto = forwardedProto || (isLocalHost ? "http" : "https");

    return new URL(`${proto}://${host}`).origin;
  } catch {
    return fallback;
  }
}

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const appName = String(APP.NAME);
  const appDescription = String(APP.DESCRIPTION);
  const baseUrl = await getRequestBaseUrl();

  return {
    id: "/",
    name: appName,
    short_name: appName,
    description: appDescription,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#000000",
    launch_handler: {
      client_mode: "navigate-existing",
    },
    related_applications: [
      {
        platform: "webapp",
        url: `${baseUrl}/manifest.webmanifest`,
      },
    ],
    icons: [
      {
        purpose: "maskable",
        sizes: "48x48",
        src: "/images/logo/maskable_icon_x48.png",
        type: "image/png",
      },
      {
        purpose: "maskable",
        sizes: "72x72",
        src: "/images/logo/maskable_icon_x72.png",
        type: "image/png",
      },
      {
        purpose: "maskable",
        sizes: "96x96",
        src: "/images/logo/maskable_icon_x96.png",
        type: "image/png",
      },
      {
        purpose: "maskable",
        sizes: "128x128",
        src: "/images/logo/maskable_icon_x128.png",
        type: "image/png",
      },
      {
        purpose: "any",
        src: "/images/logo/maskable_icon_x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        purpose: "maskable",
        src: "/images/logo/maskable_icon_x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        purpose: "maskable",
        sizes: "384x384",
        src: "/images/logo/maskable_icon_x384.png",
        type: "image/png",
      },
      {
        purpose: "any",
        src: "/images/logo/maskable_icon_x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        purpose: "maskable",
        src: "/images/logo/maskable_icon_x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
