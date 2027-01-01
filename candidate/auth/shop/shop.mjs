// Read-only NASER Shop. No checkout code or billing flags on this page.
const plans = [
  ['Silver', '2.99', 'Organize your links', 'A creator page with a Silver badge, up to 16 social links and 8 game IDs.'],
  ['Gold', '7.99', 'Show your work', 'Everything in Silver, plus a profile banner, view counter and supporter wall.'],
  ['Champion', '11.99', 'Feature a project', 'Everything in Gold, plus a pinned link, 3D profile layout and Champion glow.']
];

const css = `
*{box-sizing:border-box}
:root{color-scheme:dark;font:100%/1.5 system-ui,sans-serif;background:#081220;color:#f5faff}
body{margin:auto;max-width:72rem;padding:0 clamp(1rem,4vw,3rem) 3rem;overflow-wrap:anywhere}
a{color:#8eeaff;text-underline-offset:.25em;display:inline-flex;align-items:center;min-height:44px}
a:hover{text-decoration-thickness:2px}
a:focus-visible{outline:3px solid #ffc46c;outline-offset:3px}
header,footer,.row{display:flex;gap:.5rem 1.3rem;align-items:center;justify-content:space-between;flex-wrap:wrap}
header{border-bottom:1px solid #314456;padding:.7rem 0}
.brand{color:white;text-decoration:none;font-weight:850;letter-spacing:.07em}
.brand span{color:#79ebff;margin-left:.4em}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(2.3rem,6vw,4.6rem);letter-spacing:-.05em;line-height:1.15;margin:clamp(1.4rem,5vw,3rem) 0 1.25rem}
h2{font-size:clamp(1.4rem,4vw,2rem);letter-spacing:-.035em}
h3{font-size:1.35rem}
p,footer{color:#c1d2e5}
.service,article{border:1px solid #344760;border-radius:1.4rem;padding:clamp(1rem,2.6vw,1.6rem);background:linear-gradient(155deg,#172b40,#0e1c2e)}
.service{background:radial-gradient(ellipse at 90% 0,#205365,transparent 60%),#13273b;gap:1rem}
.service p{margin-top:.4rem;max-width:39rem}
.action{background:#85ecff;color:#071a27;text-decoration:none;border-radius:2rem;padding:.75rem 1.1rem;font-weight:750;box-shadow:0 6px 20px #06203280}
.action:hover{background:#c1f6ff}
#membership{margin-top:2.2rem}
#plans{margin-bottom:.3rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:1rem;margin-top:1.25rem}
.tag{background:#143f50;color:#acF6ff;font-size:.84rem;border-radius:2rem;padding:.22rem .7rem;font-weight:700;border:1px solid #376672}
.price{margin:1rem 0;color:#bad3ec}
.price strong{color:white;font-size:2rem;font-variant-numeric:tabular-nums;letter-spacing:-.04em}
h4{margin:.5rem 0 .25rem}
footer{margin-top:2rem;border-top:1px solid #314456;padding-top:1rem}
body{padding-bottom:calc(92px + env(safe-area-inset-bottom))}
.skip{position:absolute;top:-80px}.skip:focus{top:10px;background:#081220}
.nh-tabs{position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(418px,100% - 28px);display:grid;grid-template-columns:repeat(3,1fr);padding:6px;gap:5px;border-radius:25px;background:#101e30;border:1px solid #354b63}
.nh-tabs a{display:flex;justify-content:center;align-items:center;text-decoration:none;color:#b8cbe4;font-weight:700;border-radius:18px;font-size:.88rem}
.nh-tabs a[aria-current]{background:#91efff;color:#071a2c}
@media print{.nh-tabs,.skip{display:none}}
@media(forced-colors:active){.action{border:1px solid LinkText}}
`;

const page = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Shop · Naser LLC</title>
<meta name="description" content="Request a website quote or compare planned Naser Hub memberships. Paid sign-ups are closed.">
<link rel="canonical" href="https://naser.trade/shop"><style>${css}</style>
</head><body>
<a class="skip" href="#main">Skip to content</a><header><span class="brand">NASER <span>HUB</span></span></header>
<main id="main"><h1>Shop</h1>
<section class="row service" aria-labelledby="website" id="quote">
<div><h2 id="website">Website services</h2><p>One-page website: <strong>$400</strong>. Optional updates: <strong>$25/month</strong>.</p>
<p>Review the scope and price before paying.</p></div>
<a class="action" href="/website">Request a quote →</a></section>
<section id="membership" aria-labelledby="plans"><h2 id="plans">Planned memberships</h2>
<p>Preview only. Paid sign-ups and billing are closed. Paid plans will be for adults 18+.</p>
<div class="grid">${plans.map(([name, price, title, description]) => `
<article aria-labelledby="plan-${name}"><div class="row"><h3 id="plan-${name}">${name}</h3><span class="tag">Planned</span></div>
<p class="price"><strong>$${price}</strong> / month</p><h4>${title}</h4><p>${description}</p></article>`).join('')}
</div></section></main>
<footer><span>Naser LLC · Prices in USD</span><a href="/support">Get support</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></footer>
<nav aria-label="Main navigation" class="nh-tabs"><a href="/">Home</a><a href="/messages">Messages</a><a href="/hub" aria-current="page">Hub</a></nav></body></html>`;

let stylePolicy;
export async function shop(request, env, ctx, next) {
  const {pathname} = new URL(request.url);
  if (!['/shop', '/shop/'].includes(pathname)) return next(request);
  if (!['GET','HEAD'].includes(request.method))
    return new Response(null,{status:405,headers:{Allow:'GET, HEAD','Cache-Control':'no-store'}});
  if (!stylePolicy) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(css));
    stylePolicy = 'sha256-' + btoa(String.fromCharCode(...new Uint8Array(hash)));
  }
  return new Response(request.method === 'HEAD' ? null : page, {headers:{
    'Content-Type':'text/html; charset=utf-8',
    'Cache-Control':'private, no-store',
    'Content-Security-Policy':"default-src 'none'; style-src '" + stylePolicy + "'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'no-referrer',
    'Permissions-Policy':'payment=(), camera=(), microphone=(), geolocation=()',
    'X-Frame-Options':'DENY'
  }});
}
