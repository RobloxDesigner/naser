// Browser script checks: the scripts parse, announcement links can't be look-alikes, and no handler
// reads event.currentTarget after an await (it is null by then). Run: node --no-warnings tests/scripts.test.mjs
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (name) => readFileSync(root + '/' + name, 'utf8');
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };

// 1) Every browser script is valid JavaScript.
for (const name of ['site.js', 'profile.js', 'staff.js', 'updates.js', 'calculators.js']) {
  let parsed = true;
  try { new vm.Script(read(name), { filename: name }); } catch (error) { parsed = false; console.log(String(error)); }
  ok(parsed, `${name} parses`);
}

// 2) Updates hub: http(s) URLs become safe clickable links (no HTML, no javascript:, no userinfo).
const updatesSource = read('updates.js');
const node = (tag) => ({ tag, className: '', children: [], hidden: false,
  append(...items) { this.children.push(...items); }, replaceChildren(...items) { this.children = items; } });
const textOf = (n) => n.text ?? n.textContent ?? '';
async function renderUpdate(body) {
  const list = node('ul'), status = node('p');
  const elements = { 'updates-feed': list, 'updates-status': status };
  vm.runInNewContext(updatesSource, {
    document: { getElementById: (id) => elements[id] ?? null, createElement: node, createTextNode: (text) => ({ text }) },
    location: { protocol: 'https:' }, URL,
    fetch: async () => ({ ok: true, json: async () => ({ announcements: [{ body, createdAt: Date.now() }] }) })
  });
  await new Promise((resolve) => setTimeout(resolve, 25));
  return list.children[0]?.children[1]?.children ?? [];
}
const anchors = (nodes) => nodes.filter((n) => n.tag === 'a');
const joined = (nodes) => nodes.map(textOf).join('');

let body = 'Read the guide at https://naser.trade/guide, then join us.';
let nodes = await renderUpdate(body);
ok(anchors(nodes).length === 1 && anchors(nodes)[0].href === 'https://naser.trade/guide', 'announcement links a real naser.trade page');
ok(joined(nodes) === body, 'link text and the text around it are unchanged (comma stays outside the link)');

body = 'Trap https://naser.trade@example.com/x and javascript:alert(1)';
nodes = await renderUpdate(body);
ok(anchors(nodes).length === 0 && joined(nodes) === body, 'credentialed URLs and javascript: stay plain text');

body = 'Join at https://naser.trade/join or https://www.naser.trade/join today.';
nodes = await renderUpdate(body);
const hrefs = anchors(nodes).map((a) => a.href);
const joinDest = (href) => { try { const u = new URL(String(href)); return u.origin + u.pathname; } catch { return ''; } };
ok(hrefs.map(joinDest).some((d) => d === 'https://naser.trade/join') && hrefs.map(joinDest).some((d) => d === 'https://www.naser.trade/join'), 'apex and www join URLs become links');
ok(anchors(nodes).every((a) => a.target === '_blank' && a.rel === 'noopener noreferrer'), 'links open safely in a new tab');

nodes = await renderUpdate('The site is https://naser.trade.');
ok(anchors(nodes).length === 1 && anchors(nodes)[0].href === 'https://naser.trade/' && textOf(nodes.at(-1)) === '.', 'a full stop after a link is not part of the link');

nodes = await renderUpdate('Hello\n\nVisit https://naser.trade\n© 2026 NASER® | Independent Digital Development');
ok(joined(nodes) === 'Hello' && anchors(nodes).length === 0, 'the fixed footer is still stripped from each update');

// 3) No handler may use event.currentTarget after its first await: the browser resets it to null once the
//    handler has yielded, so the code throws (the copy-address button used to do this).
const site = read('site.js').replace(/(^|\s)\/\/[^\n]*/g, '$1');
const handlers = site.split('addEventListener(').slice(1);
const late = handlers.filter((code) => { const a = code.indexOf('await '); return a >= 0 && code.lastIndexOf('currentTarget') > a; });
ok(late.length === 0, 'site.js never reads event.currentTarget after an await');
