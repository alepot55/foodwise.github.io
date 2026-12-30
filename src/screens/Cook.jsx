import { Clock } from 'lucide-react';
import { useState } from 'react';
import { Button, Card, Expiry, Section, Sheet, Title } from '../components/ui.jsx';
import { FOOD } from '../lib/foods.js';
import { byExpiry, daysBetween, suggest } from '../lib/kitchen.js';

const names = (keys) => keys.map((k) => FOOD[k].name.toLowerCase()).join(', ');

export default function Cook({ kitchen, go }) {
  const { pantry, today, act } = kitchen;
  const [open, setOpen] = useState(null);
  const soon = pantry.filter((i) => daysBetween(today, i.expires) <= 4 && i.expires >= today).sort(byExpiry);
  const ideas = suggest(pantry, today).slice(0, 6);
  return (
    <>
      <Title note={soon.length ? `${soon.length} ${soon.length === 1 ? 'food expires' : 'foods expire'} within 4 days` : 'Nothing expires within 4 days'}>
        What to cook today
      </Title>
      {soon.length > 0 && (
        <Section title="Use these first">
          <ul tabIndex={0} aria-label="Foods that expire first" className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
            {soon.map((i) => (
              <li key={i.id} className="flex w-32 shrink-0 flex-col items-center rounded-2xl bg-white p-3 text-center shadow-sm">
                <span aria-hidden className="mb-1.5 text-4xl">{FOOD[i.food].emoji}</span>
                <span className="mb-2 text-[13px] leading-tight font-bold">{FOOD[i.food].name}</span>
                <span className="mt-auto"><Expiry item={i} today={today} /></span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title="Recipes from the pantry">
        {ideas.length === 0 && (
          <Card className="text-sm text-soft">
            The pantry is empty. <button type="button" className="py-2 font-bold text-leaf underline" onClick={() => go('receipt')}>Add a receipt</button>
          </Card>
        )}
        <ul className="space-y-3">
          {ideas.map((s) => (
            <li key={s.recipe.key}>
              <button type="button" onClick={() => setOpen(s.recipe.key)} className="flex w-full gap-3.5 rounded-2xl bg-white p-3 text-left shadow-sm">
                <span aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-mint text-3xl">{s.recipe.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-tight font-bold">{s.recipe.name}</span>
                  <span className="mt-1 block text-xs text-soft">
                    {s.urgent.length ? `Saves ${names(s.urgent.map((i) => i.food))}` : 'Uses what keeps longer'}
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-xs text-soft">
                    <Clock size={12} aria-hidden /> {s.recipe.minutes} min
                    {s.missing.length > 0 && <span className="ml-2 text-amber">To buy: {names(s.missing)}</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Section>
      {open && <Recipe idea={suggest(pantry, today).find((s) => s.recipe.key === open)} today={today} onClose={() => setOpen(null)} onCook={() => { act('cook', { recipe: open }); setOpen(null); }} />}
    </>
  );
}

function Recipe({ idea, today, onClose, onCook }) {
  if (!idea) return null;
  return (
    <Sheet title={idea.recipe.name} onClose={onClose}>
      <p className="mb-3 text-sm text-soft">{idea.recipe.minutes} minutes. Cooking it takes one portion of each food from the pantry.</p>
      <ul className="mb-5 divide-y divide-neutral-100">
        {idea.taken.map((i) => (
          <li key={i.id} className="flex items-center gap-3 py-2.5 text-sm">
            <span aria-hidden className="text-xl">{FOOD[i.food].emoji}</span>
            <span className="flex-1 font-medium">{FOOD[i.food].name}</span><Expiry item={i} today={today} />
          </li>
        ))}
        {idea.missing.map((key) => (
          <li key={key} className="flex items-center gap-3 py-2.5 text-sm">
            <span aria-hidden className="text-xl">{FOOD[key].emoji}</span>
            <span className="flex-1 font-medium">{FOOD[key].name}</span><span className="text-xs font-semibold text-amber">Not in the pantry</span>
          </li>
        ))}
      </ul>
      <Button className="w-full" onClick={onCook}>Cooked it</Button>
    </Sheet>
  );
}
