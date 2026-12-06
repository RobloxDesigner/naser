// Trend + budget calculator math and home-page wiring. Run: node --no-warnings tests/calculators.test.mjs
import vm from "node:vm";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (name) => readFileSync(root + "/" + name, "utf8");
const ok = (c, m) => {
  if (!c) {
    console.log("FAIL", m);
    process.exitCode = 1;
  } else console.log("ok  ", m);
};

const source = read("calculators.js");
ok(true, "calculators.js present");
try {
  new vm.Script(source, { filename: "calculators.js" });
  ok(true, "calculators.js parses");
} catch (error) {
  ok(false, `calculators.js parses (${error})`);
}

const sandbox = { globalThis: {}, document: { readyState: "complete", getElementById: () => null, querySelectorAll: () => [], addEventListener() {} }, window: { matchMedia: () => ({ matches: true }) }, Date, Number, Math, setInterval() {} };
sandbox.globalThis = sandbox;
vm.runInNewContext(source, sandbox);
const api = sandbox.globalThis.NaserCalculators;
ok(api && typeof api.projectTrend === "function" && typeof api.planBudget === "function", "exports NaserCalculators API");

const hit = api.projectTrend({ current: 20000, dailyNet: 10, target: 20000 });
ok(hit.reached === true && hit.days === 0, "trend: already at target is reached");

const grow = api.projectTrend({ current: 12213, dailyNet: 40, target: 20000 });
ok(!grow.reached && grow.days === Math.ceil((20000 - 12213) / 40) && grow.remaining === 20000 - 12213, "trend: projects days from Dec snapshot to 20K");

const stalled = api.projectTrend({ current: 100, dailyNet: 0, target: 200 });
ok(!stalled.reached && !Number.isFinite(stalled.days) && stalled.paceNeeded === 100 / 30, "trend: zero growth asks for a 30-day pace");

const plan = api.planBudget(1000);
ok(plan.spendPool === 500 && plan.reserve === 500, "budget: half spend pool, half January reserve");
ok(plan.weeks.length === 3 && plan.weeks[0].cap === 200 && plan.weeks[1].cap === 175 && plan.weeks[2].cap === 125, "budget: weekly caps 20% / 17.5% / 12.5%");
ok(api.planBudget(0).spendPool === 0 && api.planBudget(-5).cash === 0, "budget: non-positive cash is treated as zero");

const home = read("index.html");
ok(home.includes('id="story"') && home.includes("Private development") && home.includes("Public release"), "home has private/public company timeline");
ok(home.includes("Nov 29, 2026") && home.includes("2020"), "timeline stamps private 2020 and public Nov 29, 2026");
ok(home.includes('id="tools"') && home.includes('id="trend-form"') && home.includes('id="budget-form"'), "home has trend and budget calculators");
ok(home.includes("Dec 4–10, 2026") && home.includes('id="release-window"') && home.includes("data-public-since"), "home announces public release and store window");
ok(home.includes('src="calculators.js"'), "home loads calculators.js");

const styles = read("styles.css");
ok(styles.includes(".reveal") && styles.includes(".calc-grid") && styles.includes("prefers-reduced-motion"), "styles cover calculators and smooth motion");

if (existsSync(root + "/dist/public/calculators.js")) {
  ok(read("dist/public/calculators.js").includes("projectTrend"), "built asset publishes calculators.js");
} else {
  console.log("skip built asset check (run node build.mjs first)");
}
