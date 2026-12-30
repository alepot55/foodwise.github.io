# Foodwise

Keeps track of the food at home and plans the week so that less of it expires. It runs in the browser, on a phone
or a computer: **https://alepot55.github.io/foodwise.github.io/**

It began as the prototype of a team project, with fixed screens. The team won Huawei's Tech4Good in Italy in 2024 and
went to the global finals. This version works: what is on the screen comes from the food in the pantry.

| Screen | What it does |
| --- | --- |
| Home | What the app does, in panels to try: they run the same code as the app, on an example kitchen |
| Today | The recipe that makes the best use of what expires first, with amounts and steps |
| Pantry | Every food with its portions and its date, added from a list, a receipt, a barcode or by hand |
| Receipt | Reads a photo or pasted text, in English and Italian, and finds foods and prices |
| Plan | Seven meals chosen together, so that the least food expires. Any day can be changed |
| Shopping | What the plan needs and the pantry does not have, and what is written by hand |
| Savings | Food eaten in its last two days, and food thrown away, in euro from the prices paid |
| Settings | English or Italian, light or dark, a copy of the data in a file |

Foods and recipes of one's own join the suggestions, the plan and the receipts. Every change can be undone.

## How the week is planned

Cooking each day what expires first can lose food: it may use today the one ingredient that tomorrow's recipe needed.
The plan is searched as a whole (`planWeek` in `src/lib/kitchen.js`), keeping the best 150 partial weeks at each day.
A plan costs more for every portion that expires, its price, thing to buy, repeated recipe and empty day.
Breakfasts and smoothies come after, on what the meals leave.
On 40 small random kitchens a test compares it with trying every plan: it loses the same number of portions.

## What to know before trusting it

- The usual shelf lives, portions and recipes in `src/lib/` were set by hand. The date on the pack wins, and
  every date can be changed. The app does not say whether a food is safe to eat.
- It knows 49 foods and 36 recipes. The lines of a receipt it does not understand are shown, not guessed.
- The example kitchen, with its prices and its past week, is made up.
- Everything stays in the browser: no account and no server. A photo is read on the device by
  [Tesseract.js](https://github.com/naptha/tesseract.js), whose files come from a public CDN the first time.
  Looking up a barcode sends its number, and nothing else, to [Open Food Facts](https://world.openfoodfacts.org).

## Run it

```bash
npm ci
npm run dev     # http://localhost:5173/foodwise.github.io/
npm test
npm run build
```

React, Vite and Tailwind CSS. A push to `main` tests, builds and publishes it.
