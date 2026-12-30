# Foodwise

Keeps track of the food at home and plans the week so that less of it expires. It runs in the browser, on a phone
or a computer: **https://alepot55.github.io/foodwise.github.io/**

It began as the prototype of a team project, with fixed screens. The team won Huawei's Tech4Good in Italy in 2024 and
went to the global finals. This version works: what is on the screen comes from the food in the pantry.

| Screen | What it does |
| --- | --- |
| Cook | Recipes the pantry can make today, the ones that use what expires first on top |
| Pantry | Every food with its portions and its date. Foods come from a receipt or from a list |
| Receipt | Reads a photo or pasted text, in English and Italian, and finds foods and prices |
| Plan | Seven meals chosen together, so that the fewest portions expire |
| Shop | What the plan needs and the pantry does not have |
| Savings | Food used in its last two days, and food thrown away, in euro from the receipts |

## How the week is planned

Cooking each day what expires first can lose food: it may use today the one ingredient that tomorrow's recipe needed.
The plan is searched as a whole (`planWeek` in `src/lib/kitchen.js`), keeping the best 150 partial weeks at each day.
A plan costs more for every portion that expires, thing to buy, repeated recipe and empty day.
On 40 small random kitchens a test compares it with trying every plan: it loses the same number of portions.

## What to know before trusting it

- The usual shelf lives, portions and recipes in `src/lib/foods.js` were set by hand. The date on the pack wins, and
  every date can be changed. The app does not say whether a food is safe to eat.
- It knows 31 foods and 18 recipes. The lines of a receipt it does not understand are shown, not guessed.
- The sample kitchen, with its prices, is made up.
- Everything stays in the browser: no account and no server. A photo is read on the device by
  [Tesseract.js](https://github.com/naptha/tesseract.js), whose files come from a public CDN the first time.

## Run it

```bash
npm ci
npm run dev     # http://localhost:5173/foodwise.github.io/
npm test
npm run build
```

React, Vite and Tailwind CSS. A push to `main` tests, builds and publishes it.
