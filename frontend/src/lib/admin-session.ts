import type { JWTPayload } from "./admin-fns";

/**
 * The admin area confirms the session before every screen. Asking the server
 * each time put a full round trip in front of every click, so a session
 * confirmed within the last minute is reused, and the screen change re-checks
 * it in the background (`adminSessionEnded`).
 *
 * This only saves the wait: the API still verifies the cookie on every request.
 */
const FRESH_MS = 60_000;

let confirmed: { at: number; session: JWTPayload } | null = null;
let inFlight: Promise<JWTPayload | null | undefined> | null = null;

/** The session, `null` when signed out, or `undefined` when the server could not be reached. */
function ask(): Promise<JWTPayload | null | undefined> {
  inFlight ??= fetch("/api/auth/session")
    .then(async (res) => {
      if (!res.ok) return undefined;
      const session = (await res.json()) as JWTPayload | null;
      confirmed = session ? { at: Date.now(), session } : null;
      return session;
    })
    .catch(() => undefined)
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/** For the admin route guard: instant when confirmed recently, otherwise asks the server. */
export async function getAdminSessionFast(): Promise<JWTPayload | null> {
  if (confirmed && Date.now() - confirmed.at < FRESH_MS) return confirmed.session;
  // As before, a server that cannot be reached counts as signed out.
  return (await ask()) ?? null;
}

/**
 * Background re-check on a screen change. True only when the server says the
 * session is over — a dropped connection never signs anyone out mid-edit.
 */
export async function adminSessionEnded(): Promise<boolean> {
  if (confirmed && Date.now() - confirmed.at < 10_000) return false;
  return (await ask()) === null;
}

/** Call on sign-out so the next visit to the admin area asks the server again. */
export function forgetAdminSession() {
  confirmed = null;
}
