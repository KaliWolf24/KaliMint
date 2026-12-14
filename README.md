# KaliMint

KaliMint is Katie Schley's static site: a live mining calculator, an NFT gallery, a page of free-crypto links, a tip jar, and memberships for custom-made work.

The live site is [https://kaliwolf24.github.io/KaliMint/](https://kaliwolf24.github.io/KaliMint/). GitHub Actions publishes it on every push to `main`. There is no paid host, no database, and no API key.

Nothing on the site holds visitor funds, takes deposits, sells cloud mining, or mines in the browser. Mining numbers are estimates. They are not financial advice.

## What you fill in

The site is honest when these are empty. Fill them when you have the real values.

| What | File | Empty until |
| --- | --- | --- |
| BTC, ETH/Base, and SOL tip addresses | `src/config.js` `wallets` | You paste an address. Blank coins stay hidden. |
| PayPal tip link | `src/config.js` `paypalTipUrl` | You paste an `https://` PayPal link. |
| X, Facebook, Telegram, Snapchat | `src/config.js` `social` | You paste an `https://` profile. GitHub is already set. |
| Telegram invite after someone subscribes | `src/config.js` `telegramInvite` | You paste an `https://t.me/...` link, or leave it blank and email the invite. |
| Membership name, price text, and PayPal plan ID | `src/config.js` `memberships` | You create a plan. See [docs/SETUP-MEMBERSHIPS.md](docs/SETUP-MEMBERSHIPS.md). |
| Referral, learn-and-earn, and giveaway links | `data/referrals.json` | You add a name, description, and `https://` URL. |
| NFTs | `data/nfts.json` | You add a piece. See [docs/ADDING-NFTS.md](docs/ADDING-NFTS.md). |

`paypalClientId` is already set. It is a public client ID, not a secret. Do not put a PayPal Secret in this repo.

### Referral list

`data/referrals.json` has three lists: `signups`, `learnAndEarn`, and `giveaways`. Each item is:

```json
{ "name": "YOUR NAME", "description": "YOUR DESCRIPTION", "url": "https://your-link" }
```

The Earn page says you may earn a referral reward.

## Preview on your computer

From this folder:

```bash
mkdir -p /tmp/kalimint-preview
ln -sfn "$PWD" /tmp/kalimint-preview/KaliMint
python3 -m http.server -d /tmp/kalimint-preview 8080
```

Open http://127.0.0.1:8080/KaliMint/

You do not need a build step to publish. Edit the files above and push to `main`.

## GitHub Pages

The workflow is `.github/workflows/pages.yml`. In the repo on GitHub, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**. The first deploy cannot finish until that source is selected.

## Calculator data

Prices come from CoinGecko, with CoinPaprika, mempool.space, Blockchair, or blockchain.info if CoinGecko fails. Network stats come from mempool.space (Bitcoin), litecoinspace.org (Litecoin), Blockchair (Dogecoin, and as a backup for Bitcoin and Litecoin), blockchain.info (Bitcoin backup), and api.kaspa.org (Kaspa). If a request fails, the calculator lets you type the figures yourself.
