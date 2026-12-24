// Reports script errors to this site's own log. No cookies, no third party.
let sent = 0;

function report(message, source, line, column) {
  if (sent >= 5) return;
  sent += 1;
  const strip = (value) => String(value || "").replace(/[?#][^\s)]*/g, "");
  fetch("/api/errors", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: strip(message).slice(0, 300), source: strip(source).slice(0, 200), page: location.pathname, line, column }),
  }).catch(() => {});
}

addEventListener("error", (event) => report(event.message, event.filename, event.lineno, event.colno));
addEventListener("unhandledrejection", (event) => report(event.reason?.message || event.reason, "promise"));
