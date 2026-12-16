// Reads what Supabase put on the sign-in link when it opened the app:
// `?code=` on success, `error_description` when the link was refused.

export type LinkResult = { code: string } | { error: string };

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function readSignInLink(params: Params): LinkResult {
  const code = first(params.code);
  if (code && /^[A-Za-z0-9._~-]{8,512}$/.test(code)) return { code };
  const reason = first(params.error_description) ?? first(params.error);
  if (reason && /expired/i.test(reason)) return { error: "That link has expired. Ask for a new one." };
  return { error: "That link didn't work. Ask for a new one." };
}

// Error words for a failed code exchange. A link opened on another device has
// no matching code verifier on this one.
export function exchangeError(message: string): string {
  return /verifier/i.test(message)
    ? "Open the link on the phone you asked for it on, or ask for a new one here."
    : "That link didn't work. Ask for a new one.";
}
