// The repository is public, so contact details come from Worker variables:
// SUPPORT_EMAIL, LEGAL_EMAIL and SUPPORT_PHONE. Without them, pages point to the support page.
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PHONE = /^\+?[0-9() .-]{7,20}$/;
const FALLBACK = '<a href="/support">Support</a>';

export async function fillContacts(response, env = {}) {
  if (!(response.headers.get("content-type") || "").toLowerCase().includes("text/html") || !response.body) return response;
  const html = await response.text();
  const valid = (value, pattern) => pattern.test(String(value || "").trim()) ? String(value).trim() : "";
  const support = valid(env.SUPPORT_EMAIL, EMAIL);
  const emails = { SUPPORT_EMAIL: support, LEGAL_EMAIL: valid(env.LEGAL_EMAIL, EMAIL) || support };
  const phone = valid(env.SUPPORT_PHONE, PHONE);
  const filled = html
    .replace(/<a href="mailto:\{\{(SUPPORT_EMAIL|LEGAL_EMAIL)\}\}">\{\{\1\}\}<\/a>/g, (_, name) =>
      emails[name] ? `<a href="mailto:${emails[name]}">${emails[name]}</a>` : FALLBACK)
    .replace(/<a href="tel:\{\{SUPPORT_PHONE\}\}">\{\{SUPPORT_PHONE\}\}<\/a>/g, () =>
      phone ? `<a href="tel:${phone.replace(/[^+0-9]/g, "")}">${phone}</a>` : FALLBACK);
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("etag");
  return new Response(filled, { status: response.status, statusText: response.statusText, headers });
}
