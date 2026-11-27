# Hearth & Ledger — the Marlowe household budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ibrahimdiaz0x/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ibrahimdiaz0x/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A budget site for one ordinary household — Maya and Dan Marlowe, June (9)
and Leo (6), in a three-bedroom house in Maplewood — built so keeping the
budget takes minutes a week, not a Sunday afternoon.

November 2026 at a glance: **$6,572** came in, **$4,095** went out, **$2,477**
is left over, and **$285** of bills are still to pay. Utilities ran $62 over
its $310 budget (a cold snap in week two); everything else is inside its
plan, and the emergency fund is at $6,240 of $9,000.

## What it does

- **Dashboard** — income, spending, what is left, bills still to pay, a
  donut of spending by category, budget bars, recent spending, savings goals.
- **Transactions** — all 29 November purchases (and 18 for October), with
  search, category and who-spent-it filters, sorting, add, delete, and a
  real CSV export.
- **Budgets** — a monthly plan for 10 categories; type a new number and it
  saves straight away, and the dashboard and over-budget warning follow it.
- **Bills** — 9 recurring bills with due days and autopay; mark one paid and
  the dashboard's "still to pay" figure drops with it.
- **Goals** — 4 savings goals with progress bars; add money and the bar
  moves, or create a new goal.
- **Reports** — income against spending for the last six months, drawn as
  bars, plus the month broken down by category.
- **Planner** — the 50 / 30 / 20 rule around your own numbers, recomputed
  live as you move the sliders, with a plain-words verdict.
- **Month switcher** — November and October 2026, each with its own income,
  spending and budgets.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

No build step, no network request: `app/` is plain static files, and every
figure is stored in the browser's own local storage — nothing leaves the
device. Use **Reset demo data** in the footer to put the Marlowe figures
back the way they started.

## Hand it in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the site's own code, taken in headless
Chromium (see `shots.json`): dashboard, transactions, budgets, and the
dashboard at phone size (390 × 844).

## Layout

- `app/index.html` — the page; `app/main.js` boots the router and the controls
- `app/data.js` — the household, its categories, budgets, income, transactions, bills, goals and six-month history, plus the localStorage store
- `app/views.js` — the eight pages: dashboard, transactions, budgets, bills, goals, reports, planner, about
- `app/charts.js` — the donut and bar charts, drawn on canvas by hand
- `app/style.css` — warm paper, deep green, amber accents; a phone layout under 760 px

Built for the [make.fun best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).
Original site: its own idea, design, text and names.
