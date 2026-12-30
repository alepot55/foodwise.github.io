import { ClipboardCheck, Plus, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import AddFood from '../components/AddFood.jsx';
import { Button, Chip, Chips, Emoji, Empty, Expiry, INPUT, Section, Sheet, Stepper, Title, euro, go, portions } from '../components/ui.jsx';
import { CATEGORIES, foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { byExpiry, plain, status } from '../lib/kitchen.js';
import { useKitchen } from '../lib/store.js';

const label = (item) => item.label ?? nameOf(foodOf(item.food));

export default function Pantry() {
  const { pantry, today, act } = useKitchen();
  const [text, setText] = useState('');
  const [category, setCategory] = useState(null);
  const [open, setOpen] = useState(null);
  const shown = pantry.filter((i) => (!category || foodOf(i.food).category === category) && plain(`${label(i)} ${nameOf(foodOf(i.food))}`).includes(plain(text))).sort(byExpiry);
  const groups = [
    [t('Past their date', 'Oltre la data'), ['expired']], [t('To use soon', 'Da usare presto'), ['red', 'amber']], [t('They keep', 'Durano ancora'), ['green']],
  ].map(([title, kinds]) => ({ title, items: shown.filter((i) => kinds.includes(status(i, today))) })).filter((g) => g.items.length > 0);
  const item = pantry.find((i) => i.id === open);
  return (
    <>
      <Title
        note={t(`${pantry.length} in all, the first to expire on top`, `${pantry.length} in tutto, prima quelli che scadono`)}
        action={
          <>
            {pantry.length > 0 && <Button look="icon" aria-label={t('Check the pantry', 'Controlla la dispensa')} onClick={() => go('check')}><ClipboardCheck size={20} /></Button>}
            <Button onClick={() => setOpen('new')}><Plus size={18} aria-hidden /> {t('Add', 'Aggiungi')}</Button>
          </>
        }
      >
        {t('Pantry', 'Dispensa')}
      </Title>
      {pantry.length === 0 ? (
        <Empty emoji="🧺" title={t('Nothing here yet', 'Ancora niente')}>
          {t('Add food from the list, from a barcode or from the photo of a receipt.', 'Aggiungi alimenti dalla lista, da un codice a barre o dalla foto di uno scontrino.')}
          <Button className="mt-4" onClick={() => setOpen('new')}>{t('Add food', 'Aggiungi alimenti')}</Button>
        </Empty>
      ) : (
        <>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label={t('Search the pantry', 'Cerca in dispensa')} placeholder={t('Search the pantry', 'Cerca in dispensa')} className={`${INPUT} mb-3`} />
          <Chips label={t('Kind', 'Tipo')}>
            <Chip on={!category} onClick={() => setCategory(null)}>{t('All', 'Tutto')}</Chip>
            {CATEGORIES.filter((c) => pantry.some((i) => foodOf(i.food).category === c.key)).map((c) => <Chip key={c.key} on={category === c.key} onClick={() => setCategory(c.key)}>{nameOf(c)}</Chip>)}
          </Chips>
          <div className="mt-4">
            {groups.map((g) => (
              <Section key={g.title} title={g.title}>
                <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                  {g.items.map((i) => (
                    <li key={i.id} className="flex min-w-0 items-center rounded-2xl border border-line bg-card hover:border-leaf">
                      <button type="button" onClick={() => setOpen(i.id)} className="flex min-w-0 flex-1 items-center gap-3 p-2.5 text-left">
                        <Emoji>{foodOf(i.food).emoji}</Emoji>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold">{label(i)}</span>
                          <span className="block text-[13px] text-soft">{portions(i.uses)}</span>
                        </span>
                        <Expiry item={i} today={today} />
                      </button>
                      <button type="button" aria-label={t(`Eat a portion of ${label(i)}`, `Mangia una porzione: ${label(i)}`)} title={t('Eat a portion', 'Mangia una porzione')} onClick={() => act('eat', { id: i.id }, `${label(i)}: ${t('one portion eaten', 'una porzione mangiata')}`)} className="flex size-12 shrink-0 items-center justify-center text-soft hover:text-leaf">
                        <UtensilsCrossed size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
              </Section>
            ))}
            {groups.length === 0 && <p className="py-10 text-center text-sm text-soft">{t('Nothing by this name.', 'Niente con questo nome.')}</p>}
          </div>
        </>
      )}
      {open === 'new' && <AddFood onClose={() => setOpen(null)} />}
      {item && <Item item={item} onClose={() => setOpen(null)} />}
    </>
  );
}

function Item({ item, onClose }) {
  const { act } = useKitchen();
  const name = label(item);
  const change = (what) => act('edit', { id: item.id, change: what });
  const end = (type, say) => { act(type, { id: item.id }, `${name}: ${say}`); onClose(); };
  return (
    <Sheet title={`${foodOf(item.food).emoji} ${name}`} onClose={onClose}>
      <div className="mb-5 divide-y divide-line text-[15px] font-medium">
        <label className="flex min-h-15 items-center justify-between gap-4">{t('Expires', 'Scade')}
          <input type="date" value={item.expires} onChange={(e) => e.target.value && change({ expires: e.target.value })} className={`${INPUT} !w-auto`} />
        </label>
        <div className="flex min-h-15 items-center justify-between gap-4">{t('Portions left', 'Porzioni rimaste')}
          <Stepper label={t('Portions left', 'Porzioni rimaste')} value={item.uses} onChange={(uses) => change({ uses, pack: Math.max(item.pack, uses) })} />
        </div>
        <label className="flex min-h-15 items-center justify-between gap-4">{t('Price of the pack, €', 'Prezzo della confezione, €')}
          <input type="number" inputMode="decimal" min={0} max={9999} step="0.01" defaultValue={item.price ?? ''} onChange={(e) => e.target.validity.valid && change({ price: e.target.value ? Number(e.target.value) : null })} className={`${INPUT} !w-28 text-right`} />
        </label>
      </div>
      <p className="mb-5 text-[13px] text-soft">
        {t('The first date is a guess from how long this food usually keeps. The one on the pack wins.', 'La prima data è una stima di quanto dura di solito. Vale quella sulla confezione.')}
        {item.price ? ` ${t('One portion is', 'Una porzione vale')} ${euro(item.price / item.pack)}.` : ''}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <Button onClick={() => end('finish', t('finished', 'finito'))}>{t('Finished it', 'L’ho finito')}</Button>
        <Button look="danger" onClick={() => end('throw', t('thrown away', 'buttato'))}>{t('Threw it away', 'L’ho buttato')}</Button>
      </div>
      <div className="mt-2 text-center"><Button look="link" className="!text-soft" onClick={() => end('remove', t('removed', 'tolto'))}>{t('Remove, it was a mistake', 'Togli, era un errore')}</Button></div>
    </Sheet>
  );
}
