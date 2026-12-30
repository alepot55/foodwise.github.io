import { describe, expect, it } from 'vitest';
import { CATEGORY, FOOD, FOODS } from '../src/lib/foods.js';
import { RECIPE, RECIPES } from '../src/lib/recipes.js';
import {
  addDays, daysBetween, followPlan, localDay, lost, match, newItem, planKitchen, planWeek, portion, readReceipt, recognise, record, shoppingList,
  status, suggest, totals, use,
} from '../src/lib/kitchen.js';
import { EMPTY, reduce, revive, sample } from '../src/lib/store.js';

const TODAY = '2027-03-26';
const item = (food, left, uses = 1, price = null) => ({
  id: `${food}${left}`, food, uses, pack: Math.max(uses, 1), expires: addDays(TODAY, left), price,
});

describe('days', () => {
  it('do not move when the clocks change', () => {
    expect(addDays('2027-03-27', 2)).toBe('2027-03-29');
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2);
    expect(localDay(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });
  it('give each item its colour', () => {
    expect([-1, 0, 1, 2, 4, 5].map((n) => status(item('milk', n), TODAY))).toEqual(
      ['expired', 'red', 'red', 'amber', 'amber', 'green'],
    );
  });
});

describe('the lists', () => {
  it('only ask for foods that exist', () => {
    for (const r of RECIPES) for (const key of r.needs) expect(FOOD[key], `${r.key}: ${key}`).toBeDefined();
  });
  it('say everything in both languages', () => {
    for (const thing of [...FOODS, ...RECIPES, ...Object.values(CATEGORY)]) expect(thing.name, thing.key).toHaveLength(2);
    for (const r of RECIPES) { expect(r.steps.length, r.key).toBeGreaterThan(1); for (const step of r.steps) expect(step, r.key).toHaveLength(2); }
    for (const f of FOODS) expect(CATEGORY[f.category], f.key).toBeDefined();
  });
  it('use every food in some recipe, or say which ones not', () => {
    const used = new Set(RECIPES.flatMap((r) => r.needs));
    expect(FOODS.map((f) => f.key).filter((k) => !used.has(k))).toEqual(['apple', 'pear', 'orange', 'grapes', 'oil']);
  });
  it('divide a pack into portions', () => {
    expect(portion(FOOD.chicken)).toEqual({ amount: 225, unit: 'g' });
    expect(portion(FOOD.milk)).toEqual({ amount: 250, unit: 'ml' });
    expect(portion(FOOD.eggs)).toEqual({ amount: 2, unit: 'pcs' });
    expect(portion(FOOD.bread)).toBeNull();
  });
  it('never give one word to two foods', () => {
    const words = FOODS.flatMap((f) => f.words);
    expect(new Set(words).size).toBe(words.length);
  });
});

describe('recipes', () => {
  it('take the pack that expires first, and never an expired one', () => {
    const pantry = [item('eggs', 9), item('eggs', 2), item('eggs', -1), item('spinach', 3)];
    const { taken, missing } = match(RECIPES.find((r) => r.key === 'omelette'), pantry, TODAY);
    expect(taken.map((i) => i.id)).toEqual(['eggs2', 'spinach3']);
    expect(missing).toEqual(['parmesan']);
  });
  it('come first when they use what is about to expire', () => {
    const pantry = [item('salmon', 1), item('pasta', 300), item('lemon', 20), item('tomato', 6), item('garlic', 30), item('parmesan', 40)];
    expect(suggest(pantry, TODAY)[0].recipe.key).toBe('salmonpasta');
  });
  it('use one portion at a time', () => {
    const pantry = [item('milk', 5, 2), item('eggs', 5, 1)];
    expect(use(pantry, ['milk5', 'eggs5'])).toEqual([{ ...pantry[0], uses: 1 }]);
  });
});

describe('the week', () => {
  const recipes = [
    { key: 'both', name: 'Both', minutes: 1, needs: ['chicken', 'spinach'] },
    { key: 'chicken', name: 'Chicken', minutes: 1, needs: ['chicken'] },
    { key: 'spinach', name: 'Spinach', minutes: 1, needs: ['spinach'] },
    { key: 'pasta', name: 'Pasta', minutes: 1, needs: ['pasta'] },
  ];
  it('saves what one day at a time would lose', () => {
    // Two portions of chicken expire tomorrow, one of spinach today: spinach has to go in with the first.
    const pantry = [item('chicken', 1, 2), item('spinach', 0, 1)];
    const plan = planWeek(pantry, TODAY, 2, { recipes, buy: 0 });
    expect(plan.meals.map((m) => m.recipe)).toEqual(['both', 'chicken']);
    expect(plan.lost.uses).toBe(0);
    expect(plan.without.uses).toBe(3);
  });
  it('matches trying every plan, on small kitchens', () => {
    const keys = [...recipes.map((r) => r.key), null];
    const byKey = Object.fromEntries(recipes.map((r) => [r.key, r]));
    let seed = 7;
    const random = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let round = 0; round < 40; round += 1) {
      const pantry = ['chicken', 'spinach', 'pasta'].map((f) => item(f, random(4), 1 + random(3)));
      let best = Infinity;
      const walk = (n, left) => {
        if (n === 3) { best = Math.min(best, lost(left, addDays(TODAY, 2)).uses); return; }
        for (const key of keys) {
          if (!key) { walk(n + 1, left); continue; }
          const { taken, missing } = match(byKey[key], left, addDays(TODAY, n));
          if (missing.length === 0) walk(n + 1, use(left, taken.map((i) => i.id)));
        }
      };
      walk(0, pantry);
      expect(planWeek(pantry, TODAY, 3, { recipes, buy: 0 }).lost.uses).toBe(best);
    }
  });
  it('plans the sample kitchen fast enough for a phone, and never wastes more than doing nothing', () => {
    const start = performance.now();
    const { pantry } = sample(TODAY);
    const { days, without, after } = followPlan(planKitchen(pantry, TODAY), pantry, TODAY);
    expect(performance.now() - start).toBeLessThan(3000);
    expect(days.every((d) => d.meal)).toBe(true);
    expect(after.euro).toBeLessThan(without.euro);
  });
});

describe('the shopping list', () => {
  it('shares the pantry among the meals before asking for more', () => {
    const plan = [{ day: TODAY, recipe: 'omelette' }, { day: addDays(TODAY, 1), recipe: 'frittata' }];
    const rows = shoppingList(plan, [item('eggs', 9, 1), item('spinach', 2), item('parmesan', 40, 8), item('onion', 9)]);
    expect(rows.map((r) => [r.food, r.portions, r.packs])).toEqual([['eggs', 1, 1], ['zucchini', 1, 1]]);
  });
  it('asks again for what will have expired by then', () => {
    const plan = [{ day: addDays(TODAY, 5), recipe: 'smoothie' }];
    expect(shoppingList(plan, [item('milk', 2), item('strawberry', 6), item('banana', 6)]).map((r) => r.food)).toEqual(['milk']);
  });
});

describe('receipts', () => {
  const text = `SUPERMARKET
LATTE FRESCO PS 1L        1,59 B
PETTO DI POLLO            5,48
SPINACl BUSTA             1,99
DETERSIVO PIATTI          2,20
SCONTO LATTE             -0,30
TOTALE EURO              10,96`;
  it('give foods with their price, and the lines not understood', () => {
    const { found, unknown } = readReceipt(text);
    expect(found.map((f) => [f.food, f.sure, f.price])).toEqual(
      [['milk', 'exact', 1.59], ['chicken', 'exact', 5.48], ['spinach', 'close', 1.99]],
    );
    expect(unknown).toEqual(['DETERSIVO PIATTI          2,20']);
  });
  it('do not see a food inside another word', () => {
    expect(recognise('CHAMPAGNE 20,00')).toBeNull();
    expect(recognise('OLIVE OIL 5.00').food).toBe('oil');
    expect(recognise('PEANUT BUTTER 3.00').food).toBe('butter');
  });
  it('take English prices too', () => {
    expect(readReceipt('Free range eggs  £3.20\nWHOLE MILK 1.10 A').found.map((f) => f.price)).toEqual([3.2, 1.1]);
  });
});

describe('the kitchen over time', () => {
  it('counts a meal, what it used and what was thrown away', () => {
    let state = { ...sample(TODAY), history: [], pantry: [item('salmon', 1, 1, 6), item('pasta', 90, 5, 1), item('lemon', 9, 3, 1.5), item('milk', -1, 2, 1)] };
    state = reduce(state, { type: 'cook', recipe: 'salmonpasta', today: TODAY });
    state = reduce(state, { type: 'throw', id: 'milk-1', today: TODAY });
    expect(state.pantry.map((i) => [i.food, i.uses])).toEqual([['pasta', 4], ['lemon', 2]]);
    expect(totals(state.history, TODAY)).toEqual({ used: 6.7, rescued: 6, wasted: 1, meals: 1 });
  });
  it('puts what was bought in the pantry with a date', () => {
    const before = sample(TODAY);
    const state = reduce(before, { type: 'add', items: [{ food: 'milk', price: 1.59 }], today: TODAY });
    const added = state.pantry.filter((i) => !before.pantry.some((b) => b.id === i.id));
    expect(added).toMatchObject([{ food: 'milk', price: 1.59, expires: addDays(TODAY, 7) }]);
  });
  it('keeps the price of a portion when a pack is half used', () => {
    expect(record({ ...newItem('milk', TODAY, { price: 2 }), uses: 1 }, TODAY, 'used').euro).toBe(0.5);
  });
  it('eats one portion, and forgets what was added by mistake', () => {
    const start = { ...EMPTY, pantry: [item('milk', 5, 2, 1), item('eggs', 9)] };
    const eaten = reduce(start, { type: 'eat', id: 'milk5', today: TODAY });
    expect([eaten.pantry[0].uses, eaten.history[0].euro]).toEqual([1, 0.5]);
    const removed = reduce(start, { type: 'remove', id: 'milk5', today: TODAY });
    expect([removed.pantry.length, removed.history.length]).toEqual([1, 0]);
  });
  it('plans again around what was cooked today', () => {
    let state = reduce(sample(TODAY), { type: 'plan', today: TODAY });
    const first = state.plan.find((m) => m.day === TODAY && !m.light).recipe;
    state = reduce(state, { type: 'cook', recipe: first, today: TODAY });
    state = reduce(state, { type: 'plan', today: TODAY });
    expect(state.plan.filter((m) => !m.light)).toHaveLength(7);
    expect(state.plan).toContainEqual(expect.objectContaining({ day: TODAY, recipe: first, done: true }));
  });
  it('puts away what was written by hand only when it is a food', () => {
    let state = reduce(EMPTY, { type: 'want', names: ['Soap', 'Latte'], today: TODAY });
    for (const { id } of state.extra) state = reduce(state, { type: 'tick', id, today: TODAY });
    state = reduce(state, { type: 'shelve', foods: ['eggs'], today: TODAY });
    expect(state.pantry.map((i) => i.food)).toEqual(['eggs', 'milk']);
    expect([state.extra, state.bought]).toEqual([[], []]);
  });
});

describe('foods and recipes of the user', () => {
  const food = { key: 'own-tofu', name: 'Tofu', emoji: '🍽️', category: 'other', qty: '', uses: 2, days: 9, words: ['TOFU'] };
  const recipe = { key: 'own-1', name: 'Tofu and rice', emoji: '🍽️', minutes: 15, needs: ['own-tofu', 'rice'], steps: [] };
  it('join the receipts, the suggestions and the plan, and leave with nothing behind', () => {
    let state = reduce(EMPTY, { type: 'food', food, today: TODAY });
    state = reduce(state, { type: 'recipe', recipe, today: TODAY });
    state = reduce(state, { type: 'add', items: [{ food: 'own-tofu' }, { food: 'rice' }], today: TODAY });
    expect(recognise('TOFU BIO 2,50').food).toBe('own-tofu');
    expect(suggest(state.pantry, TODAY)[0].recipe.key).toBe('own-1');
    state = reduce(state, { type: 'meal', day: TODAY, recipe: 'own-1', today: TODAY });
    expect(followPlan(state.plan, state.pantry, TODAY).days[0].missing).toEqual([]);
    state = reduce(state, { type: 'unrecipe', recipe: 'own-1', today: TODAY });
    expect([state.plan, RECIPE['own-1']]).toEqual([[], undefined]);
  });
  it('find again a kitchen saved by the first version', () => {
    const old = { pantry: [item('milk', 3)], plan: [], bought: [], history: [], sample: false };
    expect(revive(old)).toMatchObject({ started: true, extra: [], recipes: [] });
    expect(revive({ ...old, sample: true }).started).toBe(false);
  });
  it('survive a copy in a file, which is refused when it is something else', () => {
    const state = { ...sample(TODAY), foods: [food], recipes: [recipe] };
    expect(revive(JSON.parse(JSON.stringify(state)))).toEqual(state);
    for (const wrong of [{ pantry: 3 }, { pantry: [{ food: 'nothing', uses: 1, pack: 1, expires: TODAY }] }, { pantry: [{ food: 'milk', uses: 1, pack: 1, expires: 'soon' }] }])
      expect(() => revive(wrong)).toThrow();
  });
});
