/**
 * "Send a new link" on the check-your-inbox screen. Off until BE-25 makes
 * `POST /users/resend-email-verification` public with `{ email }`. Until
 * then the screen shows the spam-folder text instead (FR-VER-05).
 */
export const RESEND_VERIFICATION_ENABLED = false;
