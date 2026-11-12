/**
 * Signals from the API client to the auth features (design decision 4).
 * The client does not import routing or the query cache; auth features
 * subscribe from a client component instead.
 */
const SESSION_ENDED = "session-ended";
const EMAIL_NOT_VERIFIED = "email-not-verified";

const target = new EventTarget();

type Unsubscribe = () => void;

function subscribe(type: string, listener: () => void): Unsubscribe {
  const handler = () => listener();
  target.addEventListener(type, handler);
  return () => target.removeEventListener(type, handler);
}

/** The session refresh failed: the user must log in again. */
export function emitSessionEnded(): void {
  target.dispatchEvent(new Event(SESSION_ENDED));
}

export function onSessionEnded(listener: () => void): Unsubscribe {
  return subscribe(SESSION_ENDED, listener);
}

/** A response was 403 with `EMAIL_NOT_VERIFIED` (PRD 8.6). */
export function emitEmailNotVerified(): void {
  target.dispatchEvent(new Event(EMAIL_NOT_VERIFIED));
}

export function onEmailNotVerified(listener: () => void): Unsubscribe {
  return subscribe(EMAIL_NOT_VERIFIED, listener);
}
