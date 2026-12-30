import { Check, Plus, Share2, X } from 'lucide-react';
import { useState } from 'react';
import { Button, Empty, INPUT, Section, Title, go, size } from '../components/ui.jsx';
import { CATEGORIES, foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { shoppingList } from '../lib/kitchen.js';
import { RECIPE } from '../lib/recipes.js';
import { useKitchen } from '../lib/store.js';

export default function Shop() {
  const { plan, pantry, bought, extra, today, act } = useKitchen();
  const [note, setNote] = useState('');
  const rows = shoppingList(plan.filter((m) => m.day >= today && !m.done), pantry).map((r) => {
    const f = foodOf(r.food);
    return { id: r.food, name: nameOf(f), category: f.category, why: [...new Set(r.meals)].map((m) => nameOf(RECIPE[m])).join(', '), amount: `${r.packs > 1 ? `${r.packs} x ` : ''}${size(f.qty)}`, packs: r.packs };
  });
  const all = [...rows, ...extra];
  const ticked = all.filter((r) => bought.includes(r.id));
  const groups = [
    ...CATEGORIES.map((c) => ({ title: nameOf(c), rows: rows.filter((r) => r.category === c.key) })),
    { title: t('Written by you', 'Scritti da te'), rows: extra },
  ].filter((g) => g.rows.length > 0);

  const write = (event) => {
    event.preventDefault();
    const names = new FormData(event.target).get('name').split(',').map((s) => s.trim()).filter(Boolean);
    if (names.length) act('want', { names });
    event.target.reset();
  };
  const share = async () => {
    const text = all.filter((r) => !bought.includes(r.id)).map((r) => [r.name, r.amount].filter(Boolean).join(', ')).join('\n');
    try {
      if (navigator.share) await navigator.share({ title: t('Shopping list', 'Lista della spesa'), text });
      else { await navigator.clipboard.writeText(text); setNote(t('Copied', 'Copiata')); }
    } catch (error) {
      if (error.name !== 'AbortError') setNote(t('This browser does not let the list out', 'Questo browser non lascia copiare la lista'));
    }
  };
  const shelve = () => act('shelve', { foods: rows.filter((r) => bought.includes(r.id)).flatMap((r) => Array(r.packs).fill(r.id)) }, t('Put in the pantry', 'Messo in dispensa'));
  return (
    <div className="mx-auto max-w-2xl">
      <Title
        note={t('What the plan needs and the pantry does not have', 'Quello che serve al piano e in dispensa manca')}
        action={all.length > 0 && <Button look="icon" aria-label={t('Share the list', 'Condividi la lista')} onClick={share}><Share2 size={19} /></Button>}
      >
        {t('Shopping list', 'Lista della spesa')}
      </Title>
      <form onSubmit={write} className="mb-6 flex gap-2">
        <input name="name" maxLength={200} aria-label={t('Something else to buy', 'Altro da comprare')} placeholder={t('Something else: coffee, soap…', 'Altro: caffè, sapone…')} className={INPUT} />
        <Button type="submit" look="icon" aria-label={t('Add to the list', 'Aggiungi alla lista')} className="shrink-0"><Plus size={20} /></Button>
      </form>
      {all.length === 0 && (
        plan.some((m) => m.recipe && m.day >= today)
          ? <Empty emoji="🎉" title={t('Nothing to buy', 'Niente da comprare')}>{t('The pantry has everything the plan needs.', 'La dispensa ha tutto quello che serve al piano.')}</Empty>
          : (
            <Empty emoji="🛒" title={t('The list is empty', 'La lista è vuota')}>
              {t('Plan the week and what is missing comes here by itself.', 'Pianifica la settimana e quello che manca arriva qui da solo.')}
              <div><Button className="mt-4" onClick={() => go('plan')}>{t('Plan the week', 'Pianifica la settimana')}</Button></div>
            </Empty>
          )
      )}
      {groups.map((g) => (
        <Section key={g.title} title={g.title}>
          <ul className="space-y-2">
            {g.rows.map((r) => {
              const on = bought.includes(r.id);
              return (
                <li key={r.id} className="flex items-center rounded-2xl border border-line bg-card">
                  <button type="button" role="checkbox" aria-checked={on} onClick={() => act('tick', { id: r.id })} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 p-3 text-left">
                    <span aria-hidden className={`flex size-6 shrink-0 items-center justify-center rounded-lg ${on ? 'bg-leaf text-on-leaf' : 'border-2 border-soft'}`}>{on && <Check size={15} />}</span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[15px] font-semibold ${on ? 'text-soft line-through' : ''}`}>{r.name}</span>
                      {r.why && <span className="block text-[13px] text-soft">{t('For', 'Per')} {r.why.toLowerCase()}</span>}
                    </span>
                    {r.amount && <span className="text-[13px] text-soft">{r.amount}</span>}
                  </button>
                  {!r.category && <button type="button" aria-label={t(`Remove ${r.name}`, `Togli ${r.name}`)} onClick={() => act('unwant', { id: r.id }, `${r.name}: ${t('removed', 'tolto')}`)} className="flex size-12 items-center justify-center text-soft"><X size={18} /></button>}
                </li>
              );
            })}
          </ul>
        </Section>
      ))}
      {all.length > 0 && (
        <>
          <Button className="w-full" disabled={ticked.length === 0} onClick={shelve}>{t('Bought: put it in the pantry', 'Comprato: metti in dispensa')}{ticked.length > 0 && ` (${ticked.length})`}</Button>
          {ticked.length === 0 && <p className="mt-2 text-center text-[13px] text-soft">{t('Tick what you buy, then put it away with one touch.', 'Spunta quello che compri, poi mettilo via con un tocco.')}</p>}
        </>
      )}
      <p role="status" className="mt-2 text-center text-sm text-soft">{note}</p>
    </div>
  );
}
