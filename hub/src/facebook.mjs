// Facebook Login, using the same signed-state flow as Google. Hidden until both credentials are set.
const GRAPH = "https://graph.facebook.com/v26.0";
const DIALOG = "https://www.facebook.com/v26.0/dialog/oauth";

const clean = (value) => String(value || "").trim();
const callbackUrl = (origin) => origin + "/auth/facebook/callback";

export function facebookConfigured(env) {
  return Boolean(clean(env.FACEBOOK_APP_ID) && clean(env.FACEBOOK_APP_SECRET));
}

export function facebookAuthorizeUrl(env, origin, state) {
  const url = new URL(DIALOG);
  url.search = new URLSearchParams({
    client_id: clean(env.FACEBOOK_APP_ID),
    redirect_uri: callbackUrl(origin),
    response_type: "code",
    scope: "public_profile,email",
    state
  }).toString();
  return url.toString();
}

async function appSecretProof(token, secret) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(token)));
  return [...signature].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function facebookCallback(request, env, { authOrigin, checkState, clearOauthCookies, finishSignIn, redirect }) {
  const origin = authOrigin(request, env);
  const fail = (reason) => redirect(origin + "/business?error=" + reason, clearOauthCookies(request));
  if (!facebookConfigured(env)) return fail("facebook-unavailable");
  const params = new URL(request.url).searchParams;
  if (params.get("error")) return fail("cancelled");
  const saved = await checkState(request, "facebook", params.get("state"));
  const code = params.get("code");
  if (!saved || !code) return fail("facebook");
  const secret = clean(env.FACEBOOK_APP_SECRET);
  try {
    const tokenResponse = await fetch(GRAPH + "/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clean(env.FACEBOOK_APP_ID),
        client_secret: secret,
        redirect_uri: callbackUrl(origin),
        code
      })
    });
    if (!tokenResponse.ok) return fail("facebook");
    const accessToken = clean((await tokenResponse.json()).access_token);
    if (!accessToken) return fail("facebook");
    const profileUrl = new URL(GRAPH + "/me");
    profileUrl.search = new URLSearchParams({ fields: "id,name,email", appsecret_proof: await appSecretProof(accessToken, secret) }).toString();
    const profileResponse = await fetch(profileUrl, { headers: { Authorization: "Bearer " + accessToken } });
    if (!profileResponse.ok) return fail("facebook");
    const profile = await profileResponse.json();
    // The access token is used once here and never stored.
    if (!/^\d{1,64}$/.test(String(profile.id || ""))) return fail("facebook");
    return finishSignIn(request, env, "facebook", {
      sub: String(profile.id),
      email: String(profile.email || "").slice(0, 200),
      name: String(profile.name || "").slice(0, 80)
    }, saved.r);
  } catch {
    return fail("facebook");
  }
}
