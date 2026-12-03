import type { DiscordUser } from "./discord";

export const DISCORD_SESSION_COOKIE_NAME = "lp_discord_session";

interface SessionPayload {
  user: DiscordUser;
  exp: number;
}

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + "=".repeat(padLen);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8ArrayToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Edge-runtime & Cloudflare Workers compatible HMAC-SHA256 session verifier
 * using standard Web Crypto API (`crypto.subtle`).
 */
export async function verifySessionTokenEdge(
  token?: string | null
): Promise<DiscordUser | null> {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!token || !secret || !globalThis.crypto?.subtle) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;

  const encoded = token.slice(0, dotIdx);
  const signature = token.slice(dotIdx + 1);
  if (!encoded || !signature) return null;

  try {
    const encoder = new TextEncoder();
    const key = await globalThis.crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const mac = await globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(encoded));
    const expected = uint8ArrayToBase64Url(new Uint8Array(mac));

    if (!constantTimeEqual(signature, expected)) {
      return null;
    }

    const jsonBytes = base64UrlToUint8Array(encoded);
    const payload = JSON.parse(new TextDecoder().decode(jsonBytes)) as SessionPayload;

    if (!payload?.user?.id || typeof payload.exp !== "number" || payload.exp <= Date.now()) {
      return null;
    }

    return payload.user;
  } catch {
    return null;
  }
}
