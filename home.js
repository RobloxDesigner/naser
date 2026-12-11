/* naser.trade homepage: example job filter, role picker and optional dark mode. */
(() => {
  // Links made for the old front page (sign-in and checkout returns, bot replies, shared links) carry a hub
  // section in the hash, like /#membership. The member hub now lives at /u/naser, so send those visitors there.
  const hash = location.hash.slice(1);
  let known = true;
  try { known = !hash || !!document.getElementById(decodeURIComponent(hash)); } catch (_) { known = false; }
  if (!known) {
    location.replace("/u/naser" + location.search + location.hash);
    return;
  }
  // Example listings from the plan. Clearly labelled as examples on the page.
  const JOBS = [
    { title: "Frontend Developer", co: "Example Digital", city: "Newport News", type: "Full-time", pay: "$60,000–$85,000/yr", tags: ["JavaScript", "React"] },
    { title: "Graphic Designer", co: "Example Creative", city: "Norfolk", type: "Contract", pay: "$25–$40/hr", tags: ["Design", "Branding"] },
    { title: "Customer Support Specialist", co: "Example Solutions", city: "Hampton", type: "Part-time", pay: "$18–$23/hr", tags: ["Support"] },
    { title: "Video Editor", co: "Example Media", city: "Remote", type: "Freelance", pay: "$150/project", tags: ["Video", "Editing"] }
  ];
  const $ = (id) => document.getElementById(id);
  const list = $("job-list"), count = $("count");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function render() {
    const q = $("q").value.trim().toLowerCase();
    const city = $("f-city").value, type = $("f-type").value;
    const hits = JOBS.filter((j) =>
      (!city || j.city === city) && (!type || j.type === type) &&
      (!q || (j.title + " " + j.co + " " + j.tags.join(" ")).toLowerCase().includes(q)));
    count.textContent = hits.length + " example " + (hits.length === 1 ? "opportunity" : "opportunities");
    list.innerHTML = hits.length ? hits.map((j) => `
      <article class="card job">
        <div>
          <h3 style="margin:0">${esc(j.title)}</h3>
          <div class="co">${esc(j.co)} · ${esc(j.city)} · ${esc(j.type)}</div>
          <div class="meta">${j.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        </div>
        <div style="text-align:right"><div class="pay">${esc(j.pay)}</div><a class="btn" href="#join" style="margin-top:8px">Apply</a></div>
      </article>`).join("") : '<div class="empty">No example jobs match. Try another city or type.</div>';
  }

  $("search").addEventListener("submit", (e) => {
    e.preventDefault();
    $("f-city").value = $("where").value;
    render();
    $("jobs").scrollIntoView();
  });
  $("q").addEventListener("input", render);
  $("f-city").addEventListener("change", render);
  $("f-type").addEventListener("change", render);
  render();

  // Role cards set the join heading so the choice carries into sign-up.
  const ROLE_TEXT = { seeker: "Find your next job.", freelancer: "Start selling your skills.", business: "Start hiring.", professional: "Grow your network." };
  document.querySelectorAll("[data-role]").forEach((a) => a.addEventListener("click", () => {
    $("join-sub").textContent = ROLE_TEXT[a.dataset.role] + " Free to join.";
  }));

  // Optional dark mode, remembered per browser when storage is available.
  const root = document.documentElement, btn = $("theme");
  const apply = (t) => { root.dataset.theme = t; btn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode"); };
  try { const saved = localStorage.getItem("naser-theme"); if (saved) apply(saved); } catch (_) {}
  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("naser-theme", next); } catch (_) {}
  });
})();
