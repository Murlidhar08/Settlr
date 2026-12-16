import net from "net";
import { ValidationError } from "@/lib/errors";

function isRestrictedIpv4(ip: string): boolean {
  const parts = ip.split(".");
  if (parts.length !== 4) return true;
  const octets = parts.map((p) => Number(p));
  if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;

  const [a, b] = octets;
  if (a === 0) return true; // 0.0.0.0/8 ("this" network)
  if (a === 10) return true; // 10.0.0.0/8 (RFC1918)
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true; // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local / cloud metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC1918)
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC1918)
  if (a >= 224) return true; // multicast / reserved / broadcast
  return false;
}

function expandIpv6ToHextets(rawIp: string): number[] | null {
  let ip = rawIp.split("%")[0].toLowerCase();

  // Convert trailing embedded IPv4 dotted quad to two hextets
  const lastColon = ip.lastIndexOf(":");
  if (lastColon !== -1 && ip.slice(lastColon + 1).includes(".")) {
    const ipv4Part = ip.slice(lastColon + 1);
    const ipv4Octets = ipv4Part.split(".").map((n) => Number(n));
    if (ipv4Octets.length !== 4 || ipv4Octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return null;
    }
    const hi = ((ipv4Octets[0] << 8) | ipv4Octets[1]).toString(16);
    const lo = ((ipv4Octets[2] << 8) | ipv4Octets[3]).toString(16);
    ip = `${ip.slice(0, lastColon + 1)}${hi}:${lo}`;
  }

  const sides = ip.split("::");
  if (sides.length > 2) return null;

  const parseSide = (segment: string) =>
    segment === "" ? [] : segment.split(":").map((hex) => parseInt(hex, 16));

  const left = parseSide(sides[0]);
  const right = sides.length === 2 ? parseSide(sides[1]) : [];

  if ([...left, ...right].some((n) => Number.isNaN(n) || n < 0 || n > 0xffff)) {
    return null;
  }

  if (sides.length === 1) {
    return left.length === 8 ? left : null;
  }

  const missing = 8 - (left.length + right.length);
  if (missing < 1) return null;

  return [...left, ...Array<number>(missing).fill(0), ...right];
}

function isRestrictedIpv6(rawIp: string): boolean {
  const hextets = expandIpv6ToHextets(rawIp);
  if (!hextets) return true;

  const [h0, h1, h2, h3, h4, h5, h6, h7] = hextets;
  const firstSevenZero = h0 === 0 && h1 === 0 && h2 === 0 && h3 === 0 && h4 === 0 && h5 === 0 && h6 === 0;

  if (firstSevenZero && (h7 === 0 || h7 === 1)) {
    return true; // :: (unspecified) or ::1 (loopback)
  }

  // IPv4-mapped (::ffff:a.b.c.d) or IPv4-compatible (::a.b.c.d)
  const firstFiveZero = h0 === 0 && h1 === 0 && h2 === 0 && h3 === 0 && h4 === 0;
  if (firstFiveZero && (h5 === 0xffff || h5 === 0)) {
    const embeddedIpv4 = `${(h6 >> 8) & 0xff}.${h6 & 0xff}.${(h7 >> 8) & 0xff}.${h7 & 0xff}`;
    return isRestrictedIpv4(embeddedIpv4);
  }

  if ((h0 & 0xfe00) === 0xfc00) return true; // fc00::/7 (unique local)
  if ((h0 & 0xffc0) === 0xfe80) return true; // fe80::/10 (link-local)
  if ((h0 & 0xffc0) === 0xfec0) return true; // fec0::/10 (deprecated site-local)
  if ((h0 & 0xff00) === 0xff00) return true; // ff00::/8 (multicast)

  return false;
}

function isNonCanonicalNumericIp(host: string): boolean {
  if (/^(?:0x[0-9a-f]+|\d+)$/i.test(host)) {
    return true;
  }

  const parts = host.split(".");
  if (parts.length > 0 && parts.length <= 4 && parts.every((p) => /^(?:0x[0-9a-f]+|0[0-7]*|\d+)$/i.test(p))) {
    const hasObfuscatedOctet = parts.some((p) => /^0x/i.test(p) || (p.length > 1 && p.startsWith("0")));
    if (parts.length < 4 || hasObfuscatedOctet) {
      return true;
    }
  }

  return false;
}

/**
 * Validates SMTP port falls within valid TCP port range (1-65535).
 */
export function validateSmtpPort(port?: number | string | null): void {
  if (port === undefined || port === null || port === "") return;
  const parsed = Number(port);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new ValidationError("SMTP port must be an integer between 1 and 65535");
  }
}

/** 
 * Validates SMTP host and forbids loopback, private ranges, obfuscated IPs,
 * IPv6 local/mapped addresses, and cloud metadata SSRF targets in production.
 */
export function validateSmtpHost(host?: string | null, port?: number | string | null): void {
  validateSmtpPort(port);

  if (!host) return;
  const trimmed = host.trim();
  if (!trimmed) return;

  if (/[\s\r\n\0/?#@]/.test(trimmed)) {
    throw new ValidationError("SMTP host contains invalid characters");
  }

  if (process.env.NODE_ENV !== "production") {
    return;
  }

  const unwrapped =
    trimmed.startsWith("[") && trimmed.endsWith("]")
      ? trimmed.slice(1, -1)
      : trimmed;
  const normalized = unwrapped.toLowerCase().replace(/\.+$/, "");

  if (
    !normalized ||
    normalized === "localhost" ||
    normalized === "localhost.localdomain" ||
    normalized === "ip6-localhost" ||
    normalized === "ip6-loopback" ||
    normalized.endsWith(".localhost") ||
    normalized.endsWith(".local") ||
    normalized.endsWith(".internal") ||
    isNonCanonicalNumericIp(normalized) ||
    (net.isIPv4(normalized) && isRestrictedIpv4(normalized)) ||
    (net.isIPv6(normalized.split("%")[0]) && isRestrictedIpv6(normalized))
  ) {
    throw new ValidationError(
      "Configuring internal or private network hosts as SMTP servers is restricted in production"
    );
  }
}
