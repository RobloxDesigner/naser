export const STUDIO_DRAFT_KEY = "naserTradeDraft";
export const WEBSITE_PREFILL_KEY = "naserTradeWebsitePrefill";

const KIND_LABELS = {
  food: "Food",
  service: "Home service",
  shop: "Shop",
  hustle: "Side hustle",
  event: "Event",
};

function clean(value) {
  return String(value || "").trim();
}

export function isStaleSampleDraft(saved) {
  if (!saved || typeof saved !== "object") return false;
  const blob = JSON.stringify(saved);
  return /Hilton Village Bakery|Saturday cinnamon rolls/i.test(blob);
}

export function kindLabel(kind) {
  return KIND_LABELS[kind] || clean(kind) || "";
}

export function prefillFromStudio(state = {}) {
  const business = clean(state.business);
  const kind = clean(state.kind);
  const neighborhood = clean(state.neighborhood);
  const headline = clean(state.headline);
  const details = clean(state.details);
  const hours = clean(state.hours);
  const reach = clean(state.reach);
  const price = clean(state.price);
  const typeBits = [kindLabel(kind), neighborhood].filter(Boolean);
  const needBits = [
    headline,
    details,
    hours ? `Hours: ${hours}` : "",
    price ? `Price or deal: ${price}` : "",
    reach ? `Customers reach them at: ${reach}` : "",
  ].filter(Boolean);

  return {
    business,
    kind,
    neighborhood,
    typeArea: typeBits.join(" · "),
    need: needBits.join("\n"),
    contact: reach,
    hours,
    reach,
    headline,
    details,
    price,
  };
}

export function readPrefillFromSearch(search = "") {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const state = {
    business: params.get("business") || "",
    kind: params.get("kind") || "",
    neighborhood: params.get("neighborhood") || params.get("area") || "",
    headline: params.get("headline") || "",
    details: params.get("details") || "",
    hours: params.get("hours") || "",
    reach: params.get("reach") || params.get("contact") || "",
    price: params.get("price") || "",
  };
  const prefill = prefillFromStudio(state);
  if (params.get("type")) prefill.typeArea = clean(params.get("type"));
  if (params.get("need")) prefill.need = clean(params.get("need"));
  return prefill;
}

export function hasPrefillValues(prefill = {}) {
  return Boolean(
    clean(prefill.business) ||
      clean(prefill.typeArea) ||
      clean(prefill.need) ||
      clean(prefill.contact) ||
      clean(prefill.neighborhood) ||
      clean(prefill.hours),
  );
}

export function mergePrefill(...sources) {
  const merged = {
    business: "",
    kind: "",
    neighborhood: "",
    typeArea: "",
    need: "",
    contact: "",
    hours: "",
    reach: "",
    headline: "",
    details: "",
    price: "",
  };
  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    for (const key of Object.keys(merged)) {
      const value = clean(source[key]);
      if (value && !merged[key]) merged[key] = value;
    }
  }
  if (!merged.typeArea) {
    merged.typeArea = [kindLabel(merged.kind), merged.neighborhood].filter(Boolean).join(" · ");
  }
  return merged;
}

export function websiteHref(state = {}, path = "/website") {
  const prefill = prefillFromStudio(state);
  const url = new URL(path, "https://naser.trade");
  const pairs = {
    business: prefill.business,
    kind: prefill.kind,
    neighborhood: prefill.neighborhood,
    headline: prefill.headline,
    details: prefill.details,
    hours: prefill.hours,
    reach: prefill.reach,
    price: prefill.price,
    type: prefill.typeArea,
    need: prefill.need,
    contact: prefill.contact,
  };
  for (const [key, value] of Object.entries(pairs)) {
    if (value) url.searchParams.set(key, value);
  }
  return `${url.pathname}${url.search}`;
}

export function inquiryConfig(monetization = {}) {
  const service = monetization.websiteService || {};
  const inquiry = monetization.websiteInquiry || service.inquiry || {};
  return {
    enabled: service.enabled !== false,
    endpoint: clean(inquiry.endpoint),
    contactEmail: clean(inquiry.contactEmail),
  };
}

export function buildQuoteSummary(fields = {}) {
  const business = clean(fields.business) || "Not given";
  const typeArea = clean(fields.typeArea) || "Not given";
  const need = clean(fields.need) || "Not given";
  const contact = clean(fields.contact) || "Not given";
  return [
    "Naser LLC website quote request",
    "naser.trade · Newport News / Hampton Roads",
    "",
    `Business name: ${business}`,
    `Business type / area: ${typeArea}`,
    `What they need: ${need}`,
    `Preferred contact: ${contact}`,
    "",
    "Please send a free custom quote tailored to this business.",
  ].join("\n");
}

export function missingInquiryFields(fields = {}) {
  const missing = [];
  if (!clean(fields.business)) missing.push("business name");
  if (!clean(fields.typeArea)) missing.push("business type or area");
  if (!clean(fields.need)) missing.push("what they need");
  if (!clean(fields.contact)) missing.push("preferred contact");
  return missing;
}
