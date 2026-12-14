import { readFileSync, readdirSync } from "fs";
import vm from "vm";
import assert from "assert";

const htmlFiles = readdirSync(".").filter((name) => name.endsWith(".html"));
assert.ok(htmlFiles.includes("index.html"));
assert.ok(htmlFiles.includes("404.html"));

const banned = [/lorem/i, /tiktok/i, /example\.com/i, /coinhive/i, /cryptonight/i, /webmine/i];
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  assert.ok(html.includes("Not financial advice") || file === "404.html", file + " missing disclaimer link text");
  assert.ok(html.includes("disclaimer.html"), file + " missing disclaimer link");
  assert.ok(html.includes("<title>"), file);
  assert.ok(html.includes("og:image"), file);
  assert.ok(html.includes("twitter:card"), file);
  for (const pattern of banned) {
    assert.ok(!pattern.test(html), file + " matched " + pattern);
  }
}

const index = readFileSync("index.html", "utf8");
for (const href of ["calculator.html", "nfts.html", "earn.html", "tip.html", "membership.html", "faq.html", "about.html", "contact.html"]) {
  assert.ok(index.includes(href), "home missing " + href);
}

const contact = readFileSync("contact.html", "utf8");
assert.ok(contact.includes("ktbug2024@gmail.com"));

const nfts = JSON.parse(readFileSync("data/nfts.json", "utf8"));
assert.ok(Array.isArray(nfts) && nfts.length === 0);

const referrals = JSON.parse(readFileSync("data/referrals.json", "utf8"));
assert.deepStrictEqual(referrals.signups, []);
assert.deepStrictEqual(referrals.learnAndEarn, []);
assert.deepStrictEqual(referrals.giveaways, []);

const context = { window: {} };
vm.createContext(context);
vm.runInContext(readFileSync("src/config.js", "utf8"), context);
const config = context.window.KALIMINT;
assert.strictEqual(config.email, "ktbug2024@gmail.com");
assert.strictEqual(config.ownerName, "Katie Schley");
assert.strictEqual(config.wallets.btc, "");
assert.strictEqual(config.wallets.eth, "");
assert.strictEqual(config.wallets.sol, "");
assert.strictEqual(config.paypalTipUrl, "");
assert.strictEqual(config.telegramInvite, "");
assert.ok(Array.isArray(config.memberships) && config.memberships.length === 0);
assert.ok(config.paypalClientId.startsWith("BA"));
assert.ok(!JSON.stringify(config).toLowerCase().includes("tiktok"));
assert.ok(!JSON.stringify(config).toLowerCase().includes("secret"));

const workflow = readFileSync(".github/workflows/pages.yml", "utf8");
assert.ok(workflow.includes("deploy-pages"));
assert.ok(workflow.includes("branches: [main]"));

console.log("content tests passed");
