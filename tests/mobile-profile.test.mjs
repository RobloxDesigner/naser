// Mobile profile: the glass card must stay visible on phones. Run: node --no-warnings tests/mobile-profile.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const css = readFileSync(root + '/styles.css', 'utf8');
const profileJs = readFileSync(root + '/profile.js', 'utf8');
const profileHtml = readFileSync(root + '/profile.html', 'utf8');
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };

ok(css.includes('@keyframes cardpop { from { opacity: 0; transform: translateY(40px) scale(.94); } to { opacity: 1; transform: none; } }'), 'profile card animation ends visible');
ok(css.includes('@keyframes tilein { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }'), 'social tiles animation ends visible');
ok(/body\.glass \.profile-card > \* \{ position: relative; z-index: 1; \}/.test(css), 'profile text stacks above the spinning border');
ok(/@supports \(overflow-x: clip\) \{ body\.glass \{ overflow-x: clip; \} \}/.test(css), 'phone scrolling is not trapped by overflow-x: hidden');
const mobile = css.split('@media (max-width: 700px)')[1] || '';
ok(mobile.includes('backdrop-filter: none') && mobile.includes('-webkit-backdrop-filter: none'), 'phones drop backdrop-filter on the profile card');
ok(mobile.includes('-webkit-mask: none') && mobile.includes('rgba(12, 16, 14, .96)'), 'phones replace the masked overlay with a solid card');
ok(mobile.includes('env(safe-area-inset-top)') && mobile.includes('env(safe-area-inset-bottom)'), 'profile keeps clear of the notch and home indicator');
ok(mobile.includes('flex-wrap: nowrap') && mobile.includes('min-height: 44px'), 'profile nav is one scrolling row of tappable links');
ok(/pointer: coarse/.test(profileJs) && /hover: none/.test(profileJs), 'profile tilt stays off on touch screens');
ok(/AbortSignal\.timeout === "function"/.test(profileJs), 'profile load does not throw when AbortSignal.timeout is missing');
ok(/viewport-fit=cover/.test(profileHtml), 'profile viewport uses the full phone screen');
