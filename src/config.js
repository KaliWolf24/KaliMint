/* KaliMint settings.

   Fill in only what you use. Leave "" for anything you do not have yet.
   This file is public on the website. Never put a PayPal Secret in it.
   The PayPal client id is public. It is meant to live in the page.

   After you edit this file, commit it and push to the main branch.
   GitHub Actions publishes the site.

   Membership tiers: prices are whatever you type here. The site does not
   invent a price. Leave memberships as [] until you have a real PayPal plan.
   Shape of one tier (do not leave this uncommented unless it is real):

   {
     name: "YOUR TIER NAME",
     price: "YOUR PRICE TEXT",
     planId: "P-YOURPLANID",
     perks: ["A perk you actually include"]
   }
*/
window.KALIMINT = {
  ownerName: "Katie Schley",
  email: "ktbug2024@gmail.com",
  github: "https://github.com/KaliWolf24",
  siteUrl: "https://kaliwolf24.github.io/KaliMint/",

  /* Wallet addresses. Leave "" to hide that coin on the tip page.
     eth is the same address text on Ethereum and on Base. */
  wallets: {
    btc: "",
    eth: "",
    sol: ""
  },

  /* Optional https://www.paypal.me/... or other https PayPal tip link. */
  paypalTipUrl: "",

  /* Optional https://t.me/... link shown after someone subscribes.
     Leave "" if you would rather email the invite yourself. */
  telegramInvite: "",

  /* Public PayPal client id for subscription buttons. Not a secret. */
  paypalClientId: "BAA6f2so2iUmCnAqoGF7ks3hkPbVlcDNEIby3KnxdKR-tcB7ojJmjorQGygpACvvLcpAXcITh9g4hb4Fts",

  /* Live plans only. An empty list shows "Memberships open soon". */
  memberships: [],

  /* Optional profile links. Blank entries stay hidden. No other networks are read. */
  social: {
    github: "https://github.com/KaliWolf24",
    x: "",
    facebook: "",
    telegram: "",
    snapchat: ""
  }
};
