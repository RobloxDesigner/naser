// Shows the Turnstile check on a form when the site has it turned on.
let ready;

function loadTurnstile() {
  ready ||= (async () => {
    const response = await fetch("/api/captcha");
    const { siteKey } = await response.json();
    if (!siteKey) return null;
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = resolve;
      script.onerror = () => reject(new Error("Turnstile did not load"));
      document.head.append(script);
    });
    return siteKey;
  })().catch(() => null);
  return ready;
}

export function setupCaptcha(form) {
  let widget;
  if (form) {
    loadTurnstile().then((siteKey) => {
      const actions = form.querySelector(".hero-actions");
      if (!siteKey || !actions) return;
      const box = document.createElement("div");
      actions.before(box);
      widget = window.turnstile.render(box, { sitekey: siteKey });
    });
  }
  return {
    token: () => (widget === undefined ? "" : window.turnstile.getResponse(widget) || ""),
    reset: () => {
      if (widget !== undefined) window.turnstile.reset(widget);
    },
  };
}
