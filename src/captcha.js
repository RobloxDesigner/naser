// Cloudflare Turnstile. Off until both TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set.
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export function captchaSiteKey(env) {
  const siteKey = String(env.TURNSTILE_SITE_KEY || "").trim();
  const secret = String(env.TURNSTILE_SECRET_KEY || "").trim();
  return siteKey && secret ? siteKey : "";
}

// Returns an error message, or "" when the request may continue.
export async function captchaError(request, env, data) {
  if (!captchaSiteKey(env)) return "";
  const token = String(data.captchaToken || "").trim();
  const failed = "Complete the verification check, then send again.";
  if (!token || token.length > 2048) return failed;
  const body = new FormData();
  body.append("secret", String(env.TURNSTILE_SECRET_KEY).trim());
  body.append("response", token);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) body.append("remoteip", ip);
  try {
    const response = await fetch(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(8000) });
    const result = await response.json();
    return result.success === true ? "" : failed;
  } catch {
    console.error(JSON.stringify({ message: "captcha verification unavailable" }));
    return "Verification is unavailable right now. Try again in a moment.";
  }
}
