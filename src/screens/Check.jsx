import { Check as Yes, Trash2, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { Button, Expiry, Title } from '../components/ui.jsx';
import { FOOD } from '../lib/foods.js';
import { byExpiry } from '../lib/kitchen.js';

export default function Check({ kitchen, go }) {
  const { pantry, today, act } = kitchen;
  const [queue] = useState(() => [...pantry].sort(byExpiry));
  const [at, setAt] = useState(0);
  const item = queue[at];
  const answer = (type) => { if (type) act(type, { id: item.id }); setAt(at + 1); };
  if (!item)
    return (
      <div className="py-20 text-center">
        <h1 className="mb-2 text-xl font-bold">The pantry is up to date</h1>
        <p className="mb-6 text-sm text-soft">{queue.length} foods checked</p>
        <Button className="mx-auto" onClick={() => go('pantry')}>See the pantry</Button>
      </div>
    );
  return (
    <>
      <Title note={`${at + 1} of ${queue.length}`}>Still there?</Title>
      <progress className="mb-6 h-2 w-full accent-leaf" max={queue.length} value={at} aria-label="Foods checked" />
      <div className="mb-6 rounded-3xl bg-white p-8 text-center shadow-md">
        <span aria-hidden className="mb-4 block text-7xl">{FOOD[item.food].emoji}</span>
        <h2 className="mb-2 text-xl font-bold">{FOOD[item.food].name}</h2>
        <Expiry item={item} today={today} />
      </div>
      <div className="grid gap-2.5">
        <Button onClick={() => answer()}><Yes size={16} aria-hidden /> Yes, still there</Button>
        <Button quiet onClick={() => answer('finish')}><UtensilsCrossed size={16} aria-hidden /> No, eaten</Button>
        <Button className="!bg-red" onClick={() => answer('throw')}><Trash2 size={16} aria-hidden /> No, thrown away</Button>
      </div>
    </>
  );
}
