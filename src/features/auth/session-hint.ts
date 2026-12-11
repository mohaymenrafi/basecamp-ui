/**
 * A hint, kept in `localStorage`, that this browser had a session the last
 * time the app checked. The session cookie belongs to the API origin, so the
 * static `/login` and `/register` pages cannot read it. With the hint they
 * hide their form until `GET /users/me` answers, so a logged-in visitor never
 * sees the form flash before the redirect. It is only a hint: the API decides.
 */
const STORAGE_KEY = "pc-session";

/** The `<html>` attribute that hides public-only content (see `globals.css`). */
export const SESSION_HINT_ATTRIBUTE = "data-session-hint";

export function setSessionHint(hasSession: boolean): void {
  try {
    if (hasSession) window.localStorage.setItem(STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked; the pages then show the form at once.
  }
}

/** Shows public-only content again. */
export function clearSessionHintAttribute(): void {
  document.documentElement.removeAttribute(SESSION_HINT_ATTRIBUTE);
}

/**
 * Runs before first paint on `/login` and `/register`: with the hint set, it
 * marks `<html>` so CSS hides the form until the session check answers.
 */
export const SESSION_HINT_SCRIPT = `(function(){try{if(localStorage.getItem(${JSON.stringify(
  STORAGE_KEY,
)})){document.documentElement.setAttribute(${JSON.stringify(
  SESSION_HINT_ATTRIBUTE,
)},"")}}catch(e){}})()`;
