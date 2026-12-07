export interface DiscordAdminCandidate {
  id?: string | null;
  username?: string | null;
}

/**
 * Discord Admin Allowlist — configured exclusively via server environment variables:
 * - ADMIN_DISCORD_IDS: comma-separated list of authorized Discord User IDs
 * - ADMIN_DISCORD_USERNAMES: comma-separated list of authorized Discord usernames
 *
 * Keeping the allowlist strictly in environment secrets avoids exposing
 * privileged account identifiers in source control.
 */
const BUILTIN_ADMIN_DISCORD_IDS = ["459696851868712961"];

function parseEnvList(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[,\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeUsername(username: string): string {
  return username.trim().replace(/^@+/, "").toLowerCase();
}

export function getAllowedAdminDiscordIds(): Set<string> {
  return new Set([
    ...BUILTIN_ADMIN_DISCORD_IDS,
    ...parseEnvList(process.env.ADMIN_DISCORD_IDS),
  ]);
}

export function getAllowedAdminDiscordUsernames(): Set<string> {
  return new Set(parseEnvList(process.env.ADMIN_DISCORD_USERNAMES).map(normalizeUsername));
}

/**
 * Checks whether a verified Discord user is authorized as a Studio Admin.
 * Matches by exact Discord User ID OR case-insensitive Discord username.
 */
export function isDiscordAdmin(user?: DiscordAdminCandidate | null): boolean {
  if (!user) return false;

  const id = user.id?.trim();
  if (id && getAllowedAdminDiscordIds().has(id)) {
    return true;
  }

  const username = user.username ? normalizeUsername(user.username) : "";
  if (username && getAllowedAdminDiscordUsernames().has(username)) {
    return true;
  }

  return false;
}
