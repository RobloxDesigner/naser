import {
  STUDIO_DRAFT_KEY,
  WEBSITE_PREFILL_KEY,
  hasPrefillValues,
  isStaleSampleDraft,
  mergePrefill,
  missingInquiryFields,
  prefillFromStudio,
  readPrefillFromSearch,
} from "./inquiry.js";
import { setupCaptcha } from "./captcha.js";

const $ = (id) => document.getElementById(id);
const captcha = setupCaptcha($("website-form"));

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
    companyWebsite: $("website-company-site")?.value.trim() || "",
  };
}

function applyPrefill(prefill) {
  if (prefill.business) $("website-business").value = prefill.business;
  if (prefill.typeArea) $("website-type").value = prefill.typeArea;
  if (prefill.need) $("website-need").value = prefill.need;
  if (prefill.contact) $("website-contact").value = prefill.contact;
  $("prefill-note").hidden = !hasPrefillValues(prefill);
}

function showWarning(message) {
  $("quote-warning").hidden = !message;
  $("quote-warning").textContent = message || "";
}

function showConfirmation(contact) {
  $("quote-form-panel").hidden = true;
  $("quote-result").hidden = false;
  $("quote-status").textContent =
    `Quote request received — Naser LLC will review your details and reach out via ${contact}.`;
}

function showFormAgain() {
  $("quote-result").hidden = true;
  $("quote-form-panel").hidden = false;
  $("website-form").reset();
  $("prefill-note").hidden = true;
  showWarning("");
  $("website-business").focus();
}

async function submitInquiry(fields) {
  const response = await fetch("/api/quote-requests", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      businessName: fields.business,
      businessType: fields.typeArea,
      needs: fields.need,
      preferredContact: fields.contact,
      companyWebsite: fields.companyWebsite,
      source: "naser.trade/website",
      captchaToken: captcha.token(),
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || "The quote request could not be sent. Try again in a moment.");
  }
}

async function boot() {
  const searchPrefill = readPrefillFromSearch(location.search);
  const storedPrefill = readStorage(WEBSITE_PREFILL_KEY);
  const studioDraft = readStorage(STUDIO_DRAFT_KEY);
  const draftPrefill = studioDraft ? prefillFromStudio(studioDraft) : null;
  const prefill = mergePrefill(searchPrefill, storedPrefill, draftPrefill);
  applyPrefill(prefill);

  $("website-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const fields = readForm();
    const missing = missingInquiryFields(fields);
    if (missing.length) {
      showWarning(`Add ${missing.join(", ")} before sending a quote request.`);
      return;
    }
    showWarning("");
    localStorage.setItem(
      WEBSITE_PREFILL_KEY,
      JSON.stringify({
        business: fields.business,
        typeArea: fields.typeArea,
        need: fields.need,
        contact: fields.contact,
      }),
    );
    const button = $("quote-submit");
    button.disabled = true;
    try {
      await submitInquiry(fields);
      showConfirmation(fields.contact);
    } catch (error) {
      showWarning(error.message || "The quote request could not be sent. Try again in a moment.");
    } finally {
      captcha.reset();
      button.disabled = false;
    }
  });

  $("quote-again").addEventListener("click", () => {
    showFormAgain();
  });
}

boot();
