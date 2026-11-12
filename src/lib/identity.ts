import type { ID } from "@/types/api";

/** The six identity hues (design system 4.2). */
export const IDENTITIES = [
  "clay",
  "ochre",
  "moss",
  "lake",
  "dusk",
  "heather",
] as const;

export type Identity = (typeof IDENTITIES)[number];

/**
 * Maps a user or project id to one identity hue with a 32-bit FNV-1a hash,
 * so a person or project keeps its color everywhere.
 */
export function identityFor(id: ID): Identity {
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i += 1) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return IDENTITIES[(hash >>> 0) % IDENTITIES.length];
}
