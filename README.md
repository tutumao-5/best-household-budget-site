# Hearth Ledger — Household budget planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/tutumao-5/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/tutumao-5/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth Ledger is an original household budget site that runs entirely in the browser: a dashboard for one example household, a working budget calculator with a live savings rate, a monthly planner comparing planned vs actual spending, savings goals with finish dates, and a plain-English guide with a card-payoff simulator. Every figure is computed live from one example household's data; edits save on the device only, and the site makes zero network requests.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — desktop or phone size. The five sections are reached from the top navigation: Dashboard, Calculator, Planner, Goals, Guide.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

Entered on [make.fun](https://make.fun/?ref=h0gjmsm5&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards
