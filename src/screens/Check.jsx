import { Check as Yes, Trash2, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { Bar, Button, Empty, Expiry, Title, go, portions } from '../components/ui.jsx';
import { foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { byExpiry } from '../lib/kitchen.js';
import { useKitchen } from '../lib/store.js';

export default function Check() {
  const { pantry, today, act } = useKitchen();
  const [queue] = useState(() => [...pantry].sort(byExpiry));
  const [at, setAt] = useState(0);
  const item = queue[at];
  const answer = (type) => { if (type) act(type, { id: item.id }); setAt(at + 1); };
  if (!item)
    return (
      <>
      <Title>{t('Check the pantry', 'Controlla la dispensa')}</Title>
      <Empty emoji="✅" title={t('The pantry is up to date', 'La dispensa è aggiornata')}>
        {queue.length === 1 ? t('1 food checked', '1 alimento controllato') : t(`${queue.length} foods checked`, `${queue.length} alimenti controllati`)}
        <div><Button className="mt-4" onClick={() => go('pantry')}>{t('See the pantry', 'Vai alla dispensa')}</Button></div>
      </Empty>
      </>
    );
  return (
    <div className="mx-auto max-w-md">
      <Title note={t(`${at + 1} of ${queue.length}`, `${at + 1} di ${queue.length}`)}>{t('Still there?', 'C’è ancora?')}</Title>
      <div className="mb-5"><Bar part={at / queue.length} /></div>
      <div key={item.id} className="mb-5 animate-rise rounded-3xl border border-line bg-card p-8 text-center">
        <span aria-hidden className="mb-4 block text-7xl">{foodOf(item.food).emoji}</span>
        <h2 className="mb-1 text-xl font-bold">{item.label ?? nameOf(foodOf(item.food))}</h2>
        <p className="mb-3 text-sm text-soft">{portions(item.uses)}</p>
        <Expiry item={item} today={today} />
      </div>
      <div className="grid gap-2.5">
        <Button onClick={() => answer()}><Yes size={16} aria-hidden /> {t('Yes, still there', 'Sì, c’è ancora')}</Button>
        <Button look="quiet" onClick={() => answer('finish')}><UtensilsCrossed size={16} aria-hidden /> {t('No, eaten', 'No, mangiato')}</Button>
        <Button look="danger" onClick={() => answer('throw')}><Trash2 size={16} aria-hidden /> {t('No, thrown away', 'No, buttato')}</Button>
      </div>
    </div>
  );
}
