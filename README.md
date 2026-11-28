# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/albar-maker/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/albar-maker/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeBudget is a working household budget site that runs offline from static files: a dashboard with income, spending and money left over, a monthly budget planner with planned-vs-actual bars per category, a transactions page to add, search, filter and delete income and spending, and a savings-goal tracker. It ships with a realistic example household for November 2026, clearly labelled as example data, which the user can replace with their own figures — everything is saved in the browser, no account and no network.

## What it does

- **Dashboard** — income, spending, money left over and a month-end pace check, plus spending by category and savings-goal progress.
- **Budget Planner** — a monthly limit for every category with planned-vs-actual bars; limits are editable and saved.
- **Transactions** — add income or spending, search by text, filter by category and type, delete entries; totals update everywhere.
- **Savings Goals** — targets with progress bars, add money to a goal, and start new goals.
- **Offline by design** — plain HTML, CSS and JavaScript, no build step, no network requests, works on desktop and phone.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=q1b2v57w&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
