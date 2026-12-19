import {
  STUDIO_DRAFT_KEY,
  WEBSITE_PREFILL_KEY,
  buildQuoteSummary,
  hasPrefillValues,
  inquiryConfig,
  isStaleSampleDraft,
  mergePrefill,
  missingInquiryFields,
  prefillFromStudio,
  readPrefillFromSearch,
} from "./inquiry.js";

const $ = (id) => document.getElementById(id);

function readStorage(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (!saved || typeof saved !== "object") return null;
    if (isStaleSampleDraft(saved)) {
      localStorage.removeItem(key);
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

function readForm() {
  return {
    business: $("website-business").value.trim(),
    typeArea: $("website-type").value.trim(),
    need: $("website-need").value.trim(),
    contact: $("website-contact").value.trim(),
  };
}

function applyPrefill(prefill) {
  if (prefill.business) $("website-business").value = prefill.business;
  if (prefill.typeArea) $("website-type").value = prefill.typeArea;
  if (prefill.need) $("website-need").value = prefill.need;
  if (prefill.contact) $("website-contact").value = prefill.contact;
  $("prefill-note").hidden = !hasPrefillValues(prefill);
}

function confirmButton(button) {
  button.classList.remove("is-confirmed");
  void button.offsetWidth;
  button.classList.add("is-confirmed");
}

function showSummary(summary, message) {
  $("quote-result").hidden = false;
  $("quote-summary").textContent = summary;
  $("quote-status").textContent = message;
}

async function loadMonetization() {
  try {
    return await fetch("/config/monetization.json").then((res) => res.json());
  } catch {
    return {};
  }
}

async function submitInquiry(fields, config) {
  const summary = buildQuoteSummary(fields);
  if (!config.endpoint) {
    showSummary(
      summary,
      "No live inquiry inbox is connected yet. Copy this quote request and send it to Naser LLC through naser.trade. Nothing was emailed.",
    );
    return;
  }

  try {
    const response = await fetch(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...fields, summary, source: "naser.trade/website" }),
    });
    if (response.ok) {
      showSummary(summary, "Quote request sent to the configured Naser LLC inbox.");
      return;
    }
  } catch {
    // Fall through to the copyable summary. Never claim a send that did not happen.
  }

  showSummary(
    summary,
    "The live inbox did not accept this request. Copy the quote request and send it to Naser LLC through naser.trade. Nothing was emailed.",
  );
}

async function boot() {
  const searchPrefill = readPrefillFromSearch(location.search);
  const storedPrefill = readStorage(WEBSITE_PREFILL_KEY);
  const studioDraft = readStorage(STUDIO_DRAFT_KEY);
  const draftPrefill = studioDraft ? prefillFromStudio(studioDraft) : null;
  const prefill = mergePrefill(searchPrefill, storedPrefill, draftPrefill);
  applyPrefill(prefill);

  const monetization = await loadMonetization();
  const config = inquiryConfig(monetization);

  $("website-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const fields = readForm();
    const missing = missingInquiryFields(fields);
    $("quote-warning").hidden = missing.length === 0;
    $("quote-warning").textContent = missing.length ? `Add ${missing.join(", ")} before requesting a quote.` : "";
    if (missing.length) return;
    localStorage.setItem(WEBSITE_PREFILL_KEY, JSON.stringify(fields));
    confirmButton($("quote-submit"));
    await submitInquiry(fields, config);
  });

  $("copy-quote").addEventListener("click", async () => {
    const summary = $("quote-summary").textContent;
    try {
      await navigator.clipboard.writeText(summary);
      $("quote-status").textContent = "Quote request copied. Send it to Naser LLC through naser.trade.";
    } catch {
      $("quote-status").textContent = summary;
    }
    confirmButton($("copy-quote"));
  });
}

boot();
