import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Button, Card, Section, Title } from '../components/ui.jsx';
import { CATEGORIES, FOOD } from '../lib/foods.js';
import { shoppingList } from '../lib/kitchen.js';

export default function Shop({ kitchen, go }) {
  const { plan, pantry, bought, today, act } = kitchen;
  const [note, setNote] = useState('');
  const rows = shoppingList(plan.filter((m) => m.day >= today && !m.done), pantry);
  const ticked = rows.filter((r) => bought.includes(r.food));
  const share = async () => {
    const text = rows.filter((r) => !bought.includes(r.food)).map((r) => `${FOOD[r.food].name}, ${r.packs} x ${FOOD[r.food].qty}`).join('\n');
    try {
      if (navigator.share) await navigator.share({ title: 'Shopping list', text });
      else { await navigator.clipboard.writeText(text); setNote('Copied'); }
    } catch (error) {
      if (error.name !== 'AbortError') setNote('This browser does not let the list out');
    }
  };
  return (
    <>
      <Title note="What the plan needs and the pantry does not have">Shopping list</Title>
      {rows.length === 0 && (
        <Card className="text-sm text-soft">
          {plan.some((m) => m.recipe && m.day >= today) ? 'The pantry has everything the plan needs.' : (
            <>There is no plan yet. <button type="button" onClick={() => go('plan')} className="py-2 font-bold text-leaf underline">Plan the week</button></>
          )}
        </Card>
      )}
      {CATEGORIES.filter((c) => rows.some((r) => FOOD[r.food].category === c)).map((c) => (
        <Section key={c} title={c}>
          <ul className="space-y-2">
            {rows.filter((r) => FOOD[r.food].category === c).map((r) => {
              const on = bought.includes(r.food);
              return (
                <li key={r.food}>
                  <button type="button" role="checkbox" aria-checked={on} onClick={() => act('tick', { food: r.food })} className="flex w-full items-center gap-3 rounded-xl bg-white p-3 text-left shadow-sm">
                    <span className={`flex size-6 shrink-0 items-center justify-center rounded-md ${on ? 'bg-leaf text-white' : 'border-2 border-neutral-400'}`}>{on && <Check size={14} />}</span>
                    <span className="flex-1 text-sm">
                      <span className={`font-semibold ${on ? 'line-through' : ''}`}>{FOOD[r.food].name}</span>
                      <span className="block text-xs text-soft">For {[...new Set(r.meals)].join(', ').toLowerCase()}</span>
                    </span>
                    <span className="text-xs text-soft">{r.packs > 1 && `${r.packs} x `}{FOOD[r.food].qty}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>
      ))}
      {rows.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 pb-4">
          <Button quiet onClick={share}><Share2 size={16} aria-hidden /> Share</Button>
          <Button disabled={ticked.length === 0} onClick={() => act('shelve', { foods: ticked.flatMap((r) => Array(r.packs).fill(r.food)) })}>Put in pantry</Button>
        </div>
      )}
      <p role="status" className="text-center text-xs text-soft">{note}</p>
    </>
  );
}
