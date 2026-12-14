import { writeFileSync } from "fs";

const SITE = "https://kaliwolf24.github.io/KaliMint/";
const MARK = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#0c1c19"/><path fill="#5ef2c5" d="M9 6.5h3.1l3.9 6.2 3.9-6.2H23l-5.2 8L23 22.5h-3.1l-3.9-6.1-3.9 6.1H9l5.2-8z"/><rect x="1.2" y="1.2" width="29.6" height="29.6" rx="7" fill="none" stroke="#5ef2c5" stroke-width="1.6"/></svg>`;

const NAV = [
  ["index.html", "Home", "home"],
  ["calculator.html", "Calculator", "calculator"],
  ["nfts.html", "NFTs", "nfts"],
  ["earn.html", "Earn", "earn"],
  ["tip.html", "Tip jar", "tip"],
  ["membership.html", "Membership", "membership"]
];

function units(selected) {
  return ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s"]
    .map((unit) => `<option${unit === selected ? " selected" : ""}>${unit}</option>`)
    .join("");
}

function nav(prefix, active, label) {
  return `<nav class="site-nav" aria-label="${label}">${NAV.map(([file, name, id]) => {
    const current = id === active ? ` aria-current="page"` : "";
    return `<a href="${prefix}${file}"${current}>${name}</a>`;
  }).join("")}</nav>`;
}

function chrome(prefix, active) {
  return `<a class="skip" href="#content">Skip to content</a>
<header class="site-header">
  <div class="bar">
    <a class="brand" href="${prefix}index.html">${MARK}<span>Kali<span class="mint">Mint</span></span></a>
    ${nav(prefix, active, "Primary").replace('class="site-nav"', 'class="site-nav nav-desktop"')}
    <details class="nav-details">
      <summary>Menu</summary>
      ${nav(prefix, active, "Primary mobile")}
    </details>
  </div>
</header>
<noscript><div class="wrap"><p class="banner">JavaScript is off. You can still read KaliMint. Live prices, the calculator, QR codes, and PayPal buttons need JavaScript.</p></div></noscript>`;
}

function footer(prefix) {
  const a = (file, text) => `<a href="${prefix}${file}">${text}</a>`;
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <strong>KaliMint</strong>
      <p><a href="${prefix}disclaimer.html">Not financial advice</a>. KaliMint never holds your funds.</p>
      <p><a href="mailto:ktbug2024@gmail.com">ktbug2024@gmail.com</a></p>
    </div>
    <nav aria-label="Explore">
      ${a("calculator.html", "Calculator")}
      ${a("nfts.html", "NFTs")}
      ${a("earn.html", "Earn")}
      ${a("tip.html", "Tip jar")}
      ${a("membership.html", "Membership")}
    </nav>
    <nav aria-label="About">
      ${a("about.html", "About")}
      ${a("faq.html", "FAQ")}
      ${a("contact.html", "Contact")}
      <a id="github-link" rel="me" href="https://github.com/KaliWolf24">GitHub</a>
      <span id="social-slot"></span>
    </nav>
    <nav aria-label="Legal">
      ${a("disclaimer.html", "Disclaimer")}
      ${a("terms.html", "Terms")}
      ${a("privacy.html", "Privacy")}
    </nav>
  </div>
  <div class="wrap footer-end"><p>© <span id="year">2026</span> Katie Schley</p></div>
</footer>`;
}

function page({ file, id, title, description, body, scripts, prefix = "", robots = "index,follow", extraHead = "" }) {
  const canonical = file === "index.html" ? SITE : SITE + file;
  const ogTitle = file === "index.html" ? "KaliMint" : `${title} · KaliMint`;
  const docTitle = file === "index.html" ? "KaliMint" : `${title} · KaliMint`;
  const scriptTags = ["src/config.js", "src/util.js", ...(scripts || []), "src/layout.js"]
    .map((src) => `<script src="${prefix}${src}"></script>`)
    .join("\n");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${docTitle}</title>
<meta name="description" content="${description}">
<meta name="author" content="Katie Schley">
<meta name="theme-color" content="#07110f">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${canonical}">
<meta property="og:site_name" content="KaliMint">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${ogTitle}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="KaliMint, crypto tools and custom work by Katie Schley">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${ogTitle}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${SITE}assets/og.png">
<meta name="twitter:image:alt" content="KaliMint, crypto tools and custom work by Katie Schley">
<link rel="icon" href="${prefix}favicon.ico" sizes="32x32">
<link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${prefix}assets/apple-touch.png">
<link rel="manifest" href="${prefix}site.webmanifest">
<link rel="stylesheet" href="${prefix}assets/styles.css">
${extraHead}
</head>
<body>
${chrome(prefix, id)}
<main id="content">
${body}
</main>
${footer(prefix)}
${scriptTags}
</body>
</html>
`;
  writeFileSync(file === "404.html" ? "404.html" : file, html);
}

const homeLd = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "KaliMint",
  "url": "https://kaliwolf24.github.io/KaliMint/",
  "description": "Live mining calculator, NFT gallery, free-crypto guides, tip jar, and custom-made memberships by Katie Schley.",
  "author": {
    "@type": "Person",
    "name": "Katie Schley",
    "email": "ktbug2024@gmail.com",
    "sameAs": ["https://github.com/KaliWolf24"]
  }
}
</script>`;

page({
  file: "index.html",
  id: "home",
  title: "KaliMint",
  description: "KaliMint is Katie Schley's site for a live mining calculator, her NFTs, free-crypto guides, tips, and memberships for custom-made work.",
  extraHead: homeLd,
  scripts: ["src/mining-math.js", "src/market.js", "src/home.js"],
  body: `<div class="wrap">
  <section class="hero">
    <div>
      <p class="kicker">Katie Schley</p>
      <h1>Kali<span class="mint">Mint</span></h1>
      <p class="lede">A live mining calculator, Katie's NFT gallery, guides to free crypto she chooses to list, and memberships for custom-made work.</p>
      <p class="sub">The site never holds your funds. Estimates are not a promise of profit. <a href="disclaimer.html">Not financial advice</a>.</p>
      <div class="hero-actions">
        <a class="btn" href="calculator.html">Mining calculator</a>
        <a class="btn btn-secondary" href="membership.html">Memberships</a>
      </div>
    </div>
    <div id="btc-readout" class="readout" aria-live="polite">
      <p class="readout-kicker">Bitcoin</p>
      <p>Loading the live price and hashrate…</p>
    </div>
  </section>
  <section class="section" aria-labelledby="explore-heading">
    <div class="section-head">
      <p class="kicker">On this site</p>
      <h2 id="explore-heading">Five real tools</h2>
    </div>
    <div class="cards">
      <a class="card" href="calculator.html"><span class="card-index">01</span><h2>Mining calculator</h2><p>Estimate coins, power cost, and profit from your hashrate using live price and network data.</p><span class="more">Open</span></a>
      <a class="card" href="nfts.html"><span class="card-index">02</span><h2>NFT gallery</h2><p>Pieces Katie lists, each with a link to the marketplace where it is actually for sale.</p><span class="more">Open</span></a>
      <a class="card" href="earn.html"><span class="card-index">03</span><h2>Earn free crypto</h2><p>Referral links, learn-and-earn, and giveaways, only when she adds them. No income promises.</p><span class="more">Open</span></a>
      <a class="card" href="tip.html"><span class="card-index">04</span><h2>Tip jar</h2><p>Send a tip to a wallet address she publishes, or use a PayPal tip link when one is set.</p><span class="more">Open</span></a>
      <a class="card" href="membership.html"><span class="card-index">05</span><h2>Memberships</h2><p>Monthly custom work: art, NFTs, and discounts on services Katie makes. Not an investment.</p><span class="more">Open</span></a>
    </div>
  </section>
  <section class="cta-band">
    <p class="kicker">Custom work</p>
    <h2>Memberships are for items Katie makes</h2>
    <p>A membership can include a custom AI art piece or custom NFT, discounts on websites, apps, software, books, music beats and samples, and 3D prints, early access to drops, and a members-only Telegram channel. Prices appear only after a PayPal plan is added.</p>
    <div class="actions"><a class="btn" href="membership.html">See memberships</a></div>
  </section>
  <section class="principles" aria-label="How KaliMint works">
    <article class="principle"><h2>No custody</h2><p>Tips go to wallets Katie publishes. Subscriptions are billed by PayPal. The site does not take deposits and does not invest anyone's funds.</p></article>
    <article class="principle"><h2>Estimates only</h2><p>The calculator uses public data and the numbers you type. It is not financial advice and it is not a forecast of profit.</p></article>
    <article class="principle"><h2>No browser mining</h2><p>Nothing on this site uses your computer to mine. There is no cloud-mining plan to buy.</p></article>
  </section>
</div>`
});

page({
  file: "calculator.html",
  id: "calculator",
  title: "Mining calculator",
  description: "Estimate Bitcoin, Litecoin, Dogecoin, or Kaspa mining from your hashrate, power, and electricity cost, using live prices and network data.",
  scripts: ["src/mining-math.js", "src/market.js", "src/calculator.js"],
  body: `<div class="wrap">
  <header class="page-head">
    <p class="kicker">Live data</p>
    <h1>Mining calculator</h1>
    <p class="lede">Enter your miner. KaliMint loads a public price and the network hashrate, then estimates coins, power cost, and profit. <a href="disclaimer.html">Not financial advice</a>.</p>
  </header>
  <div class="split">
    <form id="calc-form" novalidate>
      <fieldset>
        <legend>Coin</legend>
        <div class="choices">
          <label class="choice"><input type="radio" name="coin" value="btc" checked><span>Bitcoin<small>BTC · SHA-256</small></span></label>
          <label class="choice"><input type="radio" name="coin" value="ltc"><span>Litecoin<small>LTC · Scrypt</small></span></label>
          <label class="choice"><input type="radio" name="coin" value="doge"><span>Dogecoin<small>DOGE · Scrypt</small></span></label>
          <label class="choice"><input type="radio" name="coin" value="kas"><span>Kaspa<small>KAS · kHeavyHash</small></span></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Your miner</legend>
        <div class="field">
          <label for="hashrate">Your hashrate</label>
          <div class="row">
            <input id="hashrate" name="hashrate" inputmode="decimal" autocomplete="off" aria-describedby="hashrate-hint">
            <select id="hash-unit" aria-label="Hashrate unit">${units("TH/s")}</select>
          </div>
          <p class="hint" id="hashrate-hint">The speed of your miner, not the whole network.</p>
        </div>
        <div class="field">
          <label for="watts">Power (watts)</label>
          <input id="watts" name="watts" inputmode="decimal" autocomplete="off" aria-describedby="watts-hint">
          <p class="hint" id="watts-hint">Use the miner's wall draw if you know it. Enter 0 to ignore power.</p>
        </div>
        <div class="field">
          <label for="kwh">Electricity (USD per kWh)</label>
          <input id="kwh" name="kwh" inputmode="decimal" autocomplete="off">
        </div>
        <div class="field">
          <label for="fee">Pool fee (%)</label>
          <input id="fee" name="fee" inputmode="decimal" autocomplete="off" aria-describedby="fee-hint">
          <p class="hint" id="fee-hint">Enter 0 if the pool charges no fee.</p>
        </div>
        <div class="field">
          <label for="hardware">Hardware cost, USD (optional)</label>
          <input id="hardware" name="hardware" inputmode="decimal" autocomplete="off" aria-describedby="hardware-hint">
          <p class="hint" id="hardware-hint">Used only for a break-even estimate. Leave blank to skip.</p>
        </div>
      </fieldset>
      <label class="check"><input id="manual-toggle" type="checkbox"> <span>Type the price and network figures yourself</span></label>
      <fieldset id="manual" hidden>
        <legend>Figures you enter</legend>
        <p class="hint">Use this when live data fails, or when you want to try your own assumptions. Results will say they came from figures you typed.</p>
        <div class="field">
          <label for="manual-price">Coin price (USD)</label>
          <input id="manual-price" inputmode="decimal" autocomplete="off">
        </div>
        <div class="field">
          <label for="manual-hr">Network hashrate</label>
          <div class="row">
            <input id="manual-hr" inputmode="decimal" autocomplete="off">
            <select id="manual-hr-unit" aria-label="Network hashrate unit">${units("EH/s")}</select>
          </div>
          <p class="hint">The whole network, not your miner.</p>
        </div>
        <div class="field">
          <label for="manual-reward">Block reward (coins)</label>
          <input id="manual-reward" inputmode="decimal" autocomplete="off">
          <p class="hint">Coins created in one block, not the dollar value. Dogecoin's subsidy is a fixed 10,000 DOGE.</p>
        </div>
        <div class="field">
          <label for="manual-blocktime">Block time (seconds)</label>
          <input id="manual-blocktime" inputmode="decimal" autocomplete="off">
          <p class="hint">Bitcoin's target is 600, Litecoin's is 150, Dogecoin's is 60, and Kaspa has used 0.1 (10 blocks per second).</p>
        </div>
      </fieldset>
      <p id="form-error" class="warning" role="alert" hidden></p>
      <div class="actions"><button class="btn" type="submit">Calculate</button></div>
    </form>
    <div>
      <section class="net-card" aria-labelledby="net-heading">
        <p class="kicker" id="net-heading">Network right now</p>
        <p id="calc-status" role="status">Loading network data…</p>
        <dl id="net-facts" hidden></dl>
        <ul id="net-notes" hidden></ul>
        <button class="btn btn-secondary" id="reload" type="button">Reload live data</button>
      </section>
      <section class="results" aria-labelledby="results-heading">
        <h2 id="results-heading">Estimated output</h2>
        <p id="results-empty">Enter your miner numbers and press Calculate.</p>
        <div id="results-body" hidden>
          <p id="results-mode"></p>
          <div id="period-day"></div>
          <div id="period-month"></div>
          <div id="period-year"></div>
          <p id="results-share"></p>
          <p id="results-breakeven"></p>
          <div id="results-warnings"></div>
          <details>
            <summary>Figures used</summary>
            <ul id="results-used"></ul>
          </details>
          <p class="fine">A month here is 30 days. A year is 365 days. These estimates change when price or difficulty changes. Pool luck, stale shares, downtime, hardware failure, and taxes are not included. This is not financial advice.</p>
        </div>
      </section>
    </div>
  </div>
  <section class="prose">
    <h2>How the estimate is made</h2>
    <p>Coins per day = (your hashrate ÷ network hashrate) × blocks per day × block reward × (1 − pool fee). Blocks per day = 86,400 ÷ block time in seconds. Revenue = coins × the USD price. Power cost per day = (watts ÷ 1,000) × 24 × your USD per kWh. Profit = revenue − power cost. Break-even days = hardware cost ÷ daily profit, and only when daily profit is above zero.</p>
    <p>Your hashrate, watts, and electricity price stay in this browser. They are not sent to KaliMint or to the price services. If a service is down or rate-limits the request, use the checkbox to type figures yourself.</p>
  </section>
</div>`
});

page({
  file: "nfts.html",
  id: "nfts",
  title: "NFT gallery",
  description: "NFT gallery for pieces Katie Schley lists. Each card links to the marketplace where the piece is actually for sale.",
  scripts: ["src/gallery.js"],
  body: `<div class="wrap">
  <header class="page-head">
    <p class="kicker">Gallery</p>
    <h1>NFTs</h1>
    <p class="lede">Pieces Katie chooses to show. A card links out to the marketplace listing. KaliMint does not custody the NFT and does not run the sale.</p>
  </header>
  <div id="nft-gallery"><p class="empty">Loading the gallery…</p></div>
</div>`
});

page({
  file: "earn.html",
  id: "earn",
  title: "Earn free crypto",
  description: "Honest notes on sign-up bonuses, learn-and-earn quizzes, and free mints Katie lists. Referral links are disclosed. No income promises.",
  scripts: ["src/earn.js"],
  body: `<div class="wrap prose-page prose">
  <header class="page-head">
    <p class="kicker">No income promise</p>
    <h1>Earn free crypto</h1>
    <p class="lede">Ways to receive a small amount of crypto without buying a mining contract. Offers change, many require identity checks, and none of them are a wage.</p>
  </header>
  <div class="note">
    <p><strong>I may earn a referral reward</strong> if you use a link I list here. You should not pay extra because of that. Read the other site's terms before you sign up. This page does not promise income. <a href="disclaimer.html">Not financial advice</a>.</p>
  </div>
  <h2>Sign-up bonuses</h2>
  <p>Some companies pay a small amount of crypto when you create an account and finish a task they set, such as verifying your identity or making a trade. The rules, the countries they allow, and the amounts change often. If a link is listed below, it is one Katie has chosen to share. If the list is empty, she has not added one.</p>
  <div id="signup-list"><p class="empty">Loading sign-up links…</p></div>
  <h2>Learn-and-earn</h2>
  <p>Some sites teach a short lesson and pay a small amount of crypto for a quiz. Payouts are small, can end at any time, and may be taxable where you live. This is not a job. KaliMint does not run the quizzes. Links appear here only after Katie adds them.</p>
  <div id="learn-list"><p class="empty">Loading learn-and-earn links…</p></div>
  <h2>Free mints and giveaways</h2>
  <p>When Katie runs a free NFT mint or a giveaway, she will list the real link and what you need to do. A mint called free can still require a network fee paid to the blockchain, not to KaliMint. Do not send crypto to a stranger who promises a mint. Official links will be on this page.</p>
  <div id="giveaway-list"><p class="empty">Loading giveaways…</p></div>
  <h2>What this page will not do</h2>
  <ul>
    <li>It will not sell you cloud mining or a deposit plan.</li>
    <li>It will not mine with your browser.</li>
    <li>It will not promise daily income, a return, or a payout you have not read on the other site.</li>
  </ul>
  <p>Taxes may apply to crypto you receive. That depends on where you live. This site does not give tax advice.</p>
</div>`
});

page({
  file: "tip.html",
  id: "tip",
  title: "Tip jar",
  description: "Tip Katie Schley in Bitcoin, Ethereum, Base, or Solana, or with PayPal, when she has published an address.",
  scripts: ["src/qrcode-generator.js", "src/qrdraw.js", "src/tip.js"],
  body: `<div class="wrap">
  <header class="page-head">
    <p class="kicker">Direct to Katie</p>
    <h1>Tip jar</h1>
    <p class="lede">A tip goes from your wallet to an address Katie publishes. KaliMint does not receive the coins, does not hold them, and cannot reverse a transfer. Check the address and the network twice before you send.</p>
  </header>
  <div id="tip-list"><p class="empty">Loading tip addresses…</p></div>
</div>`
});

page({
  file: "membership.html",
  id: "membership",
  title: "Memberships",
  description: "Monthly memberships for custom-made work by Katie Schley. PayPal subscriptions when a plan is listed. Not an investment.",
  scripts: ["src/membership.js"],
  body: `<div class="wrap prose-page prose">
  <header class="page-head">
    <p class="kicker">Custom-made</p>
    <h1>Memberships</h1>
    <p class="lede">A KaliMint membership is a monthly subscription for custom-made work by Katie Schley. It is not an investment, not a mining contract, and not a deposit. KaliMint never holds your money. PayPal bills you if a plan is open. <a href="disclaimer.html">Not financial advice</a>.</p>
  </header>
  <h2>What memberships are for</h2>
  <ul>
    <li>A custom-made item, such as a custom AI art piece or a custom NFT</li>
    <li>Discounts on custom services: websites, apps, software, books, music beats and samples, and 3D prints</li>
    <li>Early access to drops</li>
    <li>A members-only Telegram channel</li>
  </ul>
  <p>The tier names, prices, and PayPal plan IDs come from Katie's site settings. Nothing is listed until she adds a real plan. There is no charge until you confirm it in the PayPal window.</p>
  <div id="plan-slot">
    <p>Loading membership plans… JavaScript is required for PayPal buttons. You can also email <a href="mailto:ktbug2024@gmail.com">ktbug2024@gmail.com</a>.</p>
  </div>
  <p>Questions before you join: <a href="mailto:ktbug2024@gmail.com?subject=KaliMint%20membership">email Katie</a>.</p>
</div>`
});

const faqs = [
  ["Does KaliMint hold my crypto?", "No. Tips go straight to a wallet address Katie publishes. Memberships are billed by PayPal. The site does not take deposits and does not invest anyone's funds."],
  ["Is the mining calculator financial advice?", "No. It multiplies your inputs by a live price and network data. The result is an estimate. Price and difficulty change. You can lose money. Read the disclaimer."],
  ["Why did the estimate change?", "The page loads a new price and a new network hashrate when you open it or press Reload. Pools also pay with luck, so a real day will not match the average."],
  ["Does this site mine with my computer?", "No. There is no mining program in the page. Your CPU and GPU are not used to mine, and there is no cloud-mining plan to buy."],
  ["What is a membership?", "A monthly payment for custom-made work from Katie, such as a custom art piece or custom NFT, discounts on her services, early access to drops, and a members-only Telegram channel. It is not a share of profits. Prices appear only after she adds a PayPal plan."],
  ["How do I cancel a membership?", "Cancel it in your PayPal account. KaliMint does not keep a separate subscription database. PayPal is where the billing lives."],
  ["When do I get the Telegram invite?", "After PayPal accepts the subscription, Katie emails the invite to the email on your PayPal account. If a Telegram link is set in the site settings, the thank-you message shows it too."],
  ["Are the NFTs sold on this site?", "No. Cards link to a marketplace. The sale happens there, under that site's rules. If the gallery is empty, Katie has not added pieces."],
  ["What does the referral note mean?", "If you use a link Katie posted, she may earn a referral reward from that company. You should not pay extra. Offers can end or change. The Earn page does not promise income."],
  ["How do I reach Katie?", "Email ktbug2024@gmail.com. The contact page opens your email app. The message is not stored on a server here."]
];

page({
  file: "faq.html",
  id: "faq",
  title: "FAQ",
  description: "Answers about KaliMint: funds, the mining calculator, memberships, tips, NFTs, and referrals.",
  scripts: ["src/faq.js"],
  body: `<div class="wrap prose-page">
  <header class="page-head">
    <p class="kicker">Questions</p>
    <h1>FAQ</h1>
  </header>
  ${faqs.map(([q, a], i) => `<div class="faq-item">
    <button type="button" id="faq-btn-${i}" aria-expanded="${i === 0 ? "true" : "false"}" aria-controls="faq-panel-${i}">${q}</button>
    <div class="panel" id="faq-panel-${i}" role="region" aria-labelledby="faq-btn-${i}"${i === 0 ? "" : " hidden"}><p>${a}</p></div>
  </div>`).join("\n")}
</div>`
});

page({
  file: "about.html",
  id: "about",
  title: "About",
  description: "KaliMint is a site by Katie Schley (GitHub KaliWolf24) with crypto tools and custom-made memberships.",
  body: `<div class="wrap prose-page prose">
  <header class="page-head">
    <p class="kicker">The person behind the site</p>
    <h1>About</h1>
  </header>
  <p>KaliMint is run by Katie Schley. Her GitHub account is <a href="https://github.com/KaliWolf24">KaliWolf24</a>. You can email her at <a href="mailto:ktbug2024@gmail.com">ktbug2024@gmail.com</a>.</p>
  <p>The site has five parts: a mining calculator that uses public price and network data, a gallery of NFTs she chooses to list, a page of free-crypto links she adds herself, a tip jar of wallet addresses she publishes, and memberships for custom-made work billed by PayPal when a plan is open.</p>
  <p>Custom work she offers includes websites, apps, software, books, music beats and samples, 3D prints, custom AI art, and custom NFTs.</p>
  <p>KaliMint is a static site on GitHub Pages. There is no account system and no database. The site does not hold crypto for visitors and does not run a miner in your browser.</p>
  <p>The source is public at <a href="https://github.com/KaliWolf24/KaliMint">github.com/KaliWolf24/KaliMint</a>.</p>
</div>`
});

page({
  file: "terms.html",
  id: "terms",
  title: "Terms",
  description: "Terms for using KaliMint. The site does not hold funds, sell investments, or promise mining profits.",
  body: `<div class="wrap prose-page prose">
  <header class="page-head">
    <p class="kicker">Rules for using the site</p>
    <h1>Terms</h1>
  </header>
  <p>These terms are a plain-language summary for using KaliMint. They are not a law firm's advice for your country. If you use the site, you agree to this page.</p>
  <h2>Who runs it</h2>
  <p>KaliMint is operated by Katie Schley (ktbug2024@gmail.com). The site is informational, plus a place to find her NFTs, tip addresses, referral links, and PayPal memberships for custom work.</p>
  <h2>No custody</h2>
  <p>KaliMint does not take deposits, does not hold your crypto, and does not invest funds for you. Tips are transactions you send yourself. NFT sales happen on other websites. Membership charges are processed by PayPal under PayPal's terms.</p>
  <h2>Calculator</h2>
  <p>Mining figures are estimates from the formula on the calculator page and from public data or numbers you type. They are not financial advice, not a quote, and not a guarantee of coins, revenue, or profit. You can lose money mining.</p>
  <h2>Memberships</h2>
  <p>A membership is a payment for custom goods or services Katie describes, not a security and not a mining contract. The PayPal plan is what gets billed. You can cancel in your PayPal account. Katie emails the members Telegram invite after PayPal accepts the subscription. Removing a plan from this website does not by itself cancel people who already subscribed.</p>
  <h2>Other sites</h2>
  <p>Links to marketplaces, referral offers, wallets, and PayPal leave KaliMint. Those sites have their own rules. Referral links are disclosed on the Earn page. Katie may earn a referral reward.</p>
  <h2>Acceptable use</h2>
  <p>Do not misuse the site, attempt to break it, or use it to break the law. Do not present calculator output as a promise from Katie.</p>
  <h2>Changes</h2>
  <p>Katie can change the site, these terms, prices, and listed links. The version on this page is the current one.</p>
  <h2>Contact</h2>
  <p>Email <a href="mailto:ktbug2024@gmail.com">ktbug2024@gmail.com</a>.</p>
</div>`
});

page({
  file: "privacy.html",
  id: "privacy",
  title: "Privacy",
  description: "Privacy notes for KaliMint. No accounts, no ads, and what happens when your browser loads prices or PayPal.",
  body: `<div class="wrap prose-page prose">
  <header class="page-head">
    <p class="kicker">What the site stores</p>
    <h1>Privacy</h1>
  </header>
  <p>KaliMint does not have accounts, a database, or an advertising network. Katie does not sell personal information.</p>
  <h2>Hosting</h2>
  <p>The site is hosted on GitHub Pages. GitHub may log the usual request data, such as an IP address, when your browser loads a page. Read <a href="https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement">GitHub's privacy statement</a>.</p>
  <h2>Live market data</h2>
  <p>The home page and the calculator ask your browser to load public prices and network stats from CoinGecko, mempool.space, litecoinspace.org, Blockchair, api.kaspa.org, CoinPaprika, or blockchain.info, depending on which source answers. Those services see your IP address, as any site you open does. Your hashrate, power, and electricity cost stay in your browser. They are not sent to those APIs or to Katie.</p>
  <h2>On your device</h2>
  <p>The calculator keeps a short cache of public market figures in session storage so it does not hammer the price services. After a PayPal subscription, the subscription ID is kept in session storage for that tab so the thank-you message can stay on screen. Session storage is not sent to Katie and is dropped when you close the tab. KaliMint does not set tracking cookies.</p>
  <h2>PayPal</h2>
  <p>The membership page loads PayPal's script only after a subscription plan is added in the site settings. PayPal may then set cookies to complete the subscription. Read PayPal's privacy policy at <a href="https://www.paypal.com/legalhub/privacy-full">paypal.com/legalhub/privacy-full</a>. A PayPal tip link, when published, is just a link.</p>
  <h2>Email</h2>
  <p>The contact form and the membership notice form open your email app with a message to ktbug2024@gmail.com. The site does not receive or store that message. If you email Katie, she uses the address to reply. She does not sell it.</p>
  <h2>Children</h2>
  <p>KaliMint is a general-audience site about cryptocurrency. It is not made for children.</p>
  <h2>Contact</h2>
  <p>Privacy questions: <a href="mailto:ktbug2024@gmail.com">ktbug2024@gmail.com</a>.</p>
</div>`
});

page({
  file: "disclaimer.html",
  id: "disclaimer",
  title: "Disclaimer",
  description: "Not financial advice. Mining estimates and crypto prices can change, and you can lose money.",
  body: `<div class="wrap prose-page prose">
  <header class="page-head">
    <p class="kicker">Read this</p>
    <h1>Disclaimer</h1>
  </header>
  <p><strong>Not financial advice.</strong> Nothing on KaliMint is an offer to sell securities, a solicitation to invest, or a recommendation to buy, sell, or mine any asset. Katie Schley is not your broker, advisor, or fiduciary.</p>
  <p>Cryptocurrency prices move. Mining difficulty moves. Electricity prices move. Hardware fails. Pool luck means a real day can pay more or less than the calculator's average. You can lose money.</p>
  <p>The calculator shows estimates from a published formula plus either live public data or figures you type. It leaves out transaction fees to miners, stale shares, downtime, taxes, and (unless you add it yourself) the cost of hardware failures. It is not a promise of coins, revenue, or profit.</p>
  <p>KaliMint does not offer guaranteed returns. It does not take deposits. It does not hold or invest visitor funds. It does not sell cloud-mining contracts. It does not run a miner in your browser.</p>
  <p>Memberships are payments for custom goods and services. They are not a share of earnings and they do not pay a return.</p>
  <p>Referral links and third-party offers are described by those other sites. Their bonuses can change or end. A free mint can still require a network fee. NFT purchases happen on the marketplace you open, not on KaliMint.</p>
  <p>Do your own research before you spend money or point hardware at a coin.</p>
</div>`
});

page({
  file: "contact.html",
  id: "contact",
  title: "Contact",
  description: "Email Katie Schley at ktbug2024@gmail.com about KaliMint, custom work, or memberships.",
  scripts: ["src/contact.js"],
  body: `<div class="wrap prose-page">
  <header class="page-head">
    <p class="kicker">Email</p>
    <h1>Contact</h1>
    <p class="lede">Katie Schley reads mail at <a href="mailto:ktbug2024@gmail.com">ktbug2024@gmail.com</a>. This form opens your email app. The message is not stored on KaliMint.</p>
  </header>
  <form id="contact-form" novalidate>
    <div class="field"><label for="contact-name">Your name</label><input id="contact-name" name="name" type="text" autocomplete="name" maxlength="100" required></div>
    <div class="field"><label for="contact-email">Your email</label><input id="contact-email" name="email" type="email" autocomplete="email" maxlength="200" required></div>
    <div class="field">
      <label for="contact-topic">Topic</label>
      <select id="contact-topic" name="topic">
        <option>Membership</option>
        <option>Custom work</option>
        <option>The site</option>
        <option>Something else</option>
      </select>
    </div>
    <div class="field"><label for="contact-message">Message</label><textarea id="contact-message" name="message" maxlength="5000" required></textarea></div>
    <button class="btn" type="submit">Open email</button>
    <p id="contact-status" role="status"></p>
  </form>
  <p class="hint">GitHub: <a href="https://github.com/KaliWolf24">KaliWolf24</a></p>
</div>`
});

page({
  file: "404.html",
  id: "missing",
  title: "Page not found",
  description: "That page is not on KaliMint.",
  prefix: "/KaliMint/",
  robots: "noindex",
  body: `<div class="wrap prose-page">
  <header class="page-head">
    <p class="kicker">404</p>
    <h1>That page is not on KaliMint</h1>
    <p class="lede">The link may be old, or the address may be mistyped.</p>
  </header>
  <div class="actions">
    <a class="btn" href="/KaliMint/index.html">Home</a>
    <a class="btn btn-secondary" href="/KaliMint/calculator.html">Calculator</a>
    <a class="btn btn-secondary" href="/KaliMint/contact.html">Contact</a>
  </div>
</div>`
});

console.log("wrote html pages");
