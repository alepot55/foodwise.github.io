import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button, Card, Sheet, Title, date, euro, weekday } from '../components/ui.jsx';
import { FOOD, RECIPE, RECIPES } from '../lib/foods.js';
import { addDays, lost, match, use } from '../lib/kitchen.js';

/** The plan as it stands: what each day takes, and what expires within the week all the same. */
function follow(plan, pantry, today) {
  let left = pantry.filter((i) => i.expires >= today);
  const without = lost(left, addDays(today, 6));
  const days = Array.from({ length: 7 }, (_, n) => {
    const day = addDays(today, n);
    const meal = plan.find((m) => m.day === day);
    if (!meal?.recipe || meal.done) return { day, meal };
    const { taken, missing } = match(RECIPE[meal.recipe], left, day);
    left = use(left, taken.map((i) => i.id));
    return { day, meal, missing };
  });
  return { days, without, after: lost(left, addDays(today, 6)) };
}

export default function Plan({ kitchen, go }) {
  const { plan, pantry, today, act } = kitchen;
  const [open, setOpen] = useState(null);
  const { days, without, after } = follow(plan, pantry, today);
  const planned = days.some((d) => d.meal?.recipe);
  return (
    <>
      <Title note={`${date(today)} to ${date(addDays(today, 6))}, one meal a day`}>Plan of the week</Title>
      <Card className="mb-4 !bg-mint">
        {planned ? (
          <p className="text-sm">
            Portions that expire this week: <b>{after.uses}</b> with this plan, <b>{without.uses}</b> with nothing cooked
            {without.euro > 0 && <> ({euro(after.euro)} against {euro(without.euro)})</>}.
          </p>
        ) : (
          <p className="text-sm">Without a plan, <b>{without.uses}</b> {without.uses === 1 ? 'portion expires' : 'portions expire'} this week{without.euro > 0 && <>, worth {euro(without.euro)}</>}.</p>
        )}
        <Button className="mt-3 w-full" onClick={() => act('plan')}><Sparkles size={16} aria-hidden /> {planned ? 'Plan again' : 'Plan the week'}</Button>
      </Card>
      <ul className="mb-4 space-y-2.5">
        {days.map(({ day, meal, missing }) => (
          <li key={day}>
            <button type="button" onClick={() => setOpen(day)} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-sm">
              <span className="w-10 text-center text-xs text-soft">{weekday(day)}<b className="block text-base text-ink">{Number(day.slice(8))}</b></span>
              <span aria-hidden className="w-9 text-center text-2xl">{meal?.recipe ? RECIPE[meal.recipe].emoji : '·'}</span>
              <span className="min-w-0 flex-1 text-sm font-semibold">
                {meal?.recipe ? RECIPE[meal.recipe].name : <span className="font-normal text-soft">Choose a recipe</span>}
                {meal?.done && <span className="block text-xs font-medium text-leaf">Cooked</span>}
                {missing?.length > 0 && <span className="block text-xs font-medium text-amber">To buy: {missing.map((k) => FOOD[k].name.toLowerCase()).join(', ')}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {planned && <Button quiet className="mb-4 w-full" onClick={() => go('shop')}>See the shopping list</Button>}
      {open && (
        <Sheet title={`${weekday(open, 'long')} ${date(open)}`} onClose={() => setOpen(null)}>
          <ul className="divide-y divide-neutral-100">
            {[...RECIPES, null].map((r) => (
              <li key={r?.key ?? 'none'}>
                <button type="button" className="flex min-h-11 w-full items-center gap-3 text-left text-sm" onClick={() => { act('meal', { day: open, recipe: r?.key }); setOpen(null); }}>
                  <span aria-hidden className="w-7 text-xl">{r?.emoji ?? '✕'}</span>{r?.name ?? 'Nothing planned'}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  );
}
