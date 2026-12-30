import { Camera, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button, Expiry, Sheet, Title, euro } from '../components/ui.jsx';
import { CATEGORIES, FOOD, FOODS } from '../lib/foods.js';
import { byExpiry } from '../lib/kitchen.js';

export default function Pantry({ kitchen, go }) {
  const { pantry, today, act } = kitchen;
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);
  const shown = pantry.filter((i) => filter === 'All' || FOOD[i.food].category === filter).sort(byExpiry);
  const item = pantry.find((i) => i.id === open);
  return (
    <>
      <Title
        note={`${pantry.length} ${pantry.length === 1 ? 'food' : 'foods'}, the first to expire on top`}
        action={
          <div className="flex gap-2">
            <button type="button" aria-label="Add a food" onClick={() => setOpen('new')} className="flex size-11 items-center justify-center rounded-xl bg-mint text-leaf"><Plus size={20} /></button>
            <button type="button" aria-label="Read a receipt" onClick={() => go('receipt')} className="flex size-11 items-center justify-center rounded-xl bg-mint text-leaf"><Camera size={20} /></button>
          </div>
        }
      >
        Pantry
      </Title>
      <div className="no-scrollbar -mx-5 mb-1 flex gap-2 overflow-x-auto px-5 pb-3" role="group" aria-label="Category">
        {['All', ...CATEGORIES].map((name) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}
            className={`min-h-10 shrink-0 rounded-xl px-3.5 text-xs font-semibold ${filter === name ? 'bg-leaf text-white' : 'bg-white text-ink shadow-sm'}`}>
            {name}
          </button>
        ))}
      </div>
      {shown.length === 0 && <p className="py-8 text-center text-sm text-soft">Nothing here yet.</p>}
      <ul className="grid grid-cols-2 gap-2.5 pb-4">
        {shown.map((i) => (
          <li key={i.id}>
            <button type="button" onClick={() => setOpen(i.id)} className="flex h-full w-full flex-col items-center rounded-2xl bg-white p-3 text-center shadow-sm">
              <span aria-hidden className="mb-1.5 text-4xl">{FOOD[i.food].emoji}</span>
              <span className="text-[13px] leading-tight font-bold">{FOOD[i.food].name}</span>
              <span className="mt-0.5 mb-2 text-xs text-soft">{i.uses} {i.uses === 1 ? 'portion' : 'portions'}</span>
              <span className="mt-auto"><Expiry item={i} today={today} /></span>
            </button>
          </li>
        ))}
      </ul>
      {open === 'new' && (
        <Sheet title="Add a food" onClose={() => setOpen(null)}>
          <ul className="grid grid-cols-3 gap-2">
            {FOODS.map((f) => (
              <li key={f.key}>
                <button type="button" onClick={() => { act('add', { items: [{ food: f.key }] }); setOpen(null); }} className="flex h-full w-full flex-col items-center gap-1 rounded-xl bg-page p-2.5 text-center text-xs font-medium">
                  <span aria-hidden className="text-2xl">{f.emoji}</span>{f.name}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
      {item && <Item key={item.id} item={item} act={act} onClose={() => setOpen(null)} />}
    </>
  );
}

function Item({ item, act, onClose }) {
  const change = (what) => act('edit', { id: item.id, change: what });
  const end = (type) => { act(type, { id: item.id }); onClose(); };
  return (
    <Sheet title={FOOD[item.food].name} onClose={onClose}>
      <label className="mb-4 flex items-center justify-between text-sm font-medium">
        Expires
        <input type="date" required value={item.expires} onChange={(e) => e.target.value && change({ expires: e.target.value })} className="min-h-11 rounded-xl border border-neutral-300 px-3" />
      </label>
      <div className="mb-4 flex items-center justify-between text-sm font-medium">
        Portions left
        <span className="flex items-center gap-3">
          <button type="button" aria-label="One less" disabled={item.uses < 2} onClick={() => change({ uses: item.uses - 1 })} className="flex size-11 items-center justify-center rounded-full bg-page disabled:opacity-40"><Minus size={16} /></button>
          <output className="w-5 text-center font-bold">{item.uses}</output>
          <button type="button" aria-label="One more" onClick={() => change({ uses: item.uses + 1, pack: Math.max(item.pack, item.uses + 1) })} className="flex size-11 items-center justify-center rounded-full bg-page"><Plus size={16} /></button>
        </span>
      </div>
      <p className="mb-5 text-xs text-soft">
        {item.price === null ? 'No price: it came without a receipt, so it does not count in the money saved.' : `The pack cost ${euro(item.price)}.`} The first date is a usual shelf life, set by hand: the one on the pack wins.
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <Button quiet onClick={() => end('finish')}>Finished it</Button>
        <Button className="!bg-red" onClick={() => end('throw')}>Threw it away</Button>
      </div>
    </Sheet>
  );
}
