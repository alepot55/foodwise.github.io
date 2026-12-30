// The rules of the app, with no screen in them. A pantry item is
//   { id, food, uses, expires: 'YYYY-MM-DD', price: euro or null, pack: uses when bought }
// and days are counted on the calendar, so a change of hour never moves an expiry date.
import { FOOD, foodOf } from './foods.js';
import { RECIPE, allRecipes } from './recipes.js';

const DAY = 86_400_000;
const stamp = (iso) => Date.parse(`${iso}T00:00:00Z`);
export const addDays = (iso, n) => new Date(stamp(iso) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (from, to) => Math.round((stamp(to) - stamp(from)) / DAY);
export const localDay = (now = new Date()) =>
  [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');

/** Within these days a food is one to use first. */
export const SOON = 4;

export function newItem(key, today, { price = null, id = crypto.randomUUID(), uses, expires, label } = {}) {
  const f = foodOf(key);
  const n = uses ?? f.uses;
  return { id, food: key, uses: n, pack: n, expires: expires ?? addDays(today, f.days), price, ...(label && { label }) };
}

export function status(item, today) {
  const left = daysBetween(today, item.expires);
  if (left < 0) return 'expired';
  if (left <= 1) return 'red';
  return left <= SOON ? 'amber' : 'green';
}

export const byExpiry = (a, b) => a.expires.localeCompare(b.expires) || a.id.localeCompare(b.id);
const perUse = (item) => (item.price ?? 0) / item.pack;

/** The item a recipe would take on `day`: the first to expire that is still good. */
const pick = (pantry, key, day) =>
  pantry.filter((i) => i.food === key && i.uses > 0 && i.expires >= day).sort(byExpiry)[0];

/** What a recipe takes from the pantry on `day`, and what has to be bought. */
export function match(recipe, pantry, day) {
  const taken = recipe.needs.map((key) => pick(pantry, key, day));
  return { taken: taken.filter(Boolean), missing: recipe.needs.filter((_, i) => !taken[i]) };
}

export function use(pantry, ids) {
  return pantry.map((i) => (ids.includes(i.id) ? { ...i, uses: i.uses - 1 } : i)).filter((i) => i.uses > 0);
}

/** Every recipe, best first for today: what is about to expire counts most, what is missing counts against. */
export function rank(pantry, today, recipes = allRecipes()) {
  return recipes
    .map((recipe) => {
      const { taken, missing } = match(recipe, pantry, today);
      const urgent = taken.filter((i) => daysBetween(today, i.expires) <= SOON);
      const urgency = taken.reduce((sum, i) => sum + 1 / (1 + daysBetween(today, i.expires)), 0);
      return { recipe, taken, missing, urgent, score: urgency - 0.5 * missing.length };
    })
    .sort((a, b) => b.score - a.score || a.recipe.minutes - b.recipe.minutes);
}

/** The ones that make something of what is there. */
export const suggest = (...args) => rank(...args).filter((s) => s.taken.length > 0);

/** Portions, and their price, that will have expired by the end of `until` if nothing more is cooked. */
export function lost(pantry, until) {
  const gone = pantry.filter((i) => i.expires <= until);
  return {
    uses: gone.reduce((sum, i) => sum + i.uses, 0),
    euro: gone.reduce((sum, i) => sum + i.uses * perUse(i), 0),
  };
}

/**
 * One recipe a day that leaves as little as possible to expire within the days planned.
 *
 * Looking at one day at a time can use today what only tomorrow's recipe could have saved, so the plan
 * is searched as a whole: a beam keeps the best `width` partial weeks. It buys at most `buy` things a
 * day and seldom repeats a recipe. `fill` is how much a day with no recipe weighs, in portions lost.
 */
export function planWeek(pantry, today, days = 7, { recipes = allRecipes(), width = 150, buy = 1, fill = 2 } = {}) {
  const last = addDays(today, days - 1);
  const start = pantry.filter((i) => i.expires >= today);
  let beam = [{ pantry: start, meals: [], bought: 0, again: 0 }];
  for (let n = 0; n < days; n += 1) {
    const day = addDays(today, n);
    const next = new Map();
    for (const state of beam) {
      for (const recipe of [...recipes, null]) {
        const found = recipe ? match(recipe, state.pantry, day) : { taken: [], missing: [] };
        if (recipe && (found.missing.length > buy || found.taken.length === 0)) continue;
        const left = use(state.pantry, found.taken.map((i) => i.id));
        const waste = lost(left, last);
        const again = state.again + (recipe && state.meals.some((m) => m.recipe === recipe.key) ? 1 : 0);
        const bought = state.bought + found.missing.length;
        const empty = state.meals.filter((m) => !m.recipe).length + (recipe ? 0 : 1);
        const cost = waste.uses + 0.3 * waste.euro + 0.3 * bought + 0.6 * again + fill * empty;
        const meals = [...state.meals, { day, recipe: recipe?.key ?? null, missing: found.missing }];
        const key = `${left.map((i) => `${i.id}:${i.uses}`).join()}|${meals.map((m) => m.recipe).sort().join()}`;
        if (!next.has(key) || next.get(key).cost > cost) next.set(key, { pantry: left, meals, bought, again, cost });
      }
    }
    beam = [...next.values()].sort((a, b) => a.cost - b.cost).slice(0, width);
  }
  const { meals, pantry: left } = beam[0];
  return { meals, lost: lost(left, last), without: lost(start, last) };
}

/** A week for the kitchen: a meal a day, then something light on the days it saves fruit and milk from the bin. */
export function planKitchen(pantry, today, days = 7) {
  const recipes = allRecipes();
  const { meals } = planWeek(pantry, today, days, { recipes: recipes.filter((r) => !r.light) });
  const left = followPlan(meals, pantry, today, days).left;
  const light = planWeek(left, today, days, { recipes: recipes.filter((r) => r.light), buy: 0, fill: 0 }).meals;
  return [...meals, ...light.filter((m) => m.recipe).map((m) => ({ ...m, light: true }))].sort((a, b) => a.day.localeCompare(b.day));
}

/** What the planned meals still need, once the pantry has been shared out among them in order. */
export function shoppingList(plan, pantry, recipes = allRecipes()) {
  let left = pantry;
  const list = new Map();
  for (const meal of [...plan].sort((a, b) => a.day.localeCompare(b.day))) {
    const recipe = recipes.find((r) => r.key === meal.recipe);
    if (!recipe) continue;
    const { taken, missing } = match(recipe, left, meal.day);
    left = use(left, taken.map((i) => i.id));
    for (const key of missing) {
      const row = list.get(key) ?? { food: key, portions: 0, meals: [] };
      list.set(key, { ...row, portions: row.portions + 1, meals: [...row.meals, recipe.key] });
    }
  }
  return [...list.values()].map((row) => ({ ...row, packs: Math.ceil(row.portions / foodOf(row.food).uses) }));
}

/** Money in the food used and thrown away since `since`. `history` rows are { day, kind, food, euro }. */
export function totals(history, since) {
  const rows = history.filter((h) => h.day >= since);
  const sum = (kind) => rows.filter((h) => h.kind === kind).reduce((s, h) => s + h.euro, 0);
  return {
    used: sum('used'),
    rescued: rows.filter((h) => h.kind === 'used' && h.left <= 2).reduce((s, h) => s + h.euro, 0),
    wasted: sum('wasted'),
    meals: rows.filter((h) => h.kind === 'meal').length,
  };
}

export const record = (item, day, kind, uses = 1) => ({
  day, kind, food: item.food, euro: uses * perUse(item), left: daysBetween(day, item.expires),
});

// Receipts

const PRICE = /(-?\d{1,4}\s?[.,]\s?\d{2})\s*(?:€|EUR|[A-Z*])?\s*$/;
const NOT_FOOD = /\b(TOTAL|TOTALE|SUBTOTAL|SUBTOTALE|SCONTO|DISCOUNT|CASH|CONTANTI|CARD|CARTA|CHANGE|RESTO|IVA|VAT|TAX|BANCOMAT|PAGAMENTO)\b/;
/** For searches: no accents, no capitals, no spaces at the ends. */
export const plain = (text) => clean(text).toLowerCase().trim();
const clean = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** The food a line of a receipt names, and how sure: `exact`, or `close` for a word misread by the camera. */
export function recognise(line) {
  const text = clean(line).replace(/[^A-Z ]/g, ' ').replace(/ +/g, ' ').trim();
  if (!text || NOT_FOOD.test(clean(line))) return null;
  let best = null;
  for (const f of Object.values(FOOD)) {
    for (const word of f.words) {
      if (` ${text} `.includes(` ${word} `) && (!best || best.sure === 'close' || word.length > best.word.length))
        best = { food: f.key, sure: 'exact', word };
    }
  }
  if (best) return best;
  for (const token of text.split(' ').filter((t) => t.length >= 5)) {
    for (const f of Object.values(FOOD))
      for (const word of f.words) {
        const off = word.length >= 5 ? distance(token, word) : 9;
        if (off <= (word.length >= 8 ? 2 : 1) && (!best || off < best.off)) best = { food: f.key, sure: 'close', word, off };
      }
  }
  return best;
}

/** Every line of a receipt that names a known food, with its price; and the other lines that have one. */
export function readReceipt(text) {
  const found = [];
  const unknown = [];
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const price = clean(line).match(PRICE);
    const euro = price ? Number(price[1].replace(/\s/g, '').replace(',', '.')) : null;
    const hit = recognise(line);
    if (hit) found.push({ food: hit.food, sure: hit.sure, line, price: euro !== null && euro > 0 ? euro : null });
    else if (euro !== null && euro > 0 && !NOT_FOOD.test(clean(line))) unknown.push(line);
  }
  return { found, unknown };
}

/** How much of a pack one portion is: 225 g of 450 g for two meals. Null where dividing makes no sense. */
export function portion(food) {
  const [, amount, unit] = /^(\d+) (g|ml|kg|L|pcs)$/.exec(food.qty) ?? [];
  if (!unit) return null;
  const small = { kg: 'g', L: 'ml' }[unit] ?? unit;
  const each = (Number(amount) * (small === unit ? 1 : 1000)) / food.uses;
  return { amount: small === 'pcs' ? Math.max(1, Math.round(each)) : Math.round(each / 5) * 5, unit: small };
}

/** The week as the plan stands: what each day still has to buy, and what expires with it and without it. */
export function followPlan(plan, pantry, today, days = 7) {
  const last = addDays(today, days - 1);
  let left = pantry.filter((i) => i.expires >= today);
  const without = lost(left, last);
  const rows = Array.from({ length: days }, (_, n) => {
    const day = addDays(today, n);
    const missing = [];
    const meals = plan.filter((m) => m.day === day && RECIPE[m.recipe]);
    for (const meal of meals.filter((m) => !m.done)) {
      const found = match(RECIPE[meal.recipe], left, day);
      left = use(left, found.taken.map((i) => i.id));
      missing.push(...found.missing);
    }
    return { day, meal: meals.find((m) => !m.light), light: meals.find((m) => m.light), missing };
  });
  return { days: rows, without, after: lost(left, last), left };
}
