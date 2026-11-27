# DealSleuth — Real Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/jarcokpahang5-ai/solmara-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/jarcokpahang5-ai/solmara-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site for the make.fun competition
`black-friday-deal-finder-01`. It lists real Black Friday / Cyber Monday deals
checked on Friday 27 November 2026, each with its product, store, store link,
sale price, usual price, discount, check time, price source, and an honest
verdict (new low / strong deal / routine sale) with the evidence.

## The site

- `app/index.html` — the page; `app/style.css` — the look; `app/app.js` —
  rendering, search, filters and sort; `app/deals.js` — the 40 deals.
- Search by name, filter by category, store and minimum discount; sort by best
  deal, biggest discount, biggest saving or lowest price. Works with no network
  request: every file it loads is under `app/`.
- Store links open the store's own search for the exact product (the stores
  block automated fetching of product pages). Each card cites the deals source
  that showed the price and that source's own check date.

## Run it

```sh
node serve.ts          # app/ on http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `vendor/makefun-frontend.ts`.

## License

MIT — see `LICENSE`.

<sub>Entered on [make.fun](https://make.fun/?ref=yv60esak&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
