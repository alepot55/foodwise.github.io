import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import FoodPicker from '../components/FoodPicker.jsx';
import { Button, Title, go } from '../components/ui.jsx';
import { t } from '../lib/i18n.js';
import { EMPTY, useKitchen } from '../lib/store.js';

/** The first pantry, in a minute: touch what is at home. */
export default function Start() {
  const { sample, pantry, act } = useKitchen();
  const [chosen, setChosen] = useState([]);
  const toggle = (key) => setChosen(chosen.includes(key) ? chosen.filter((k) => k !== key) : [...chosen, key]);
  const enter = (place) => {
    if (sample) act('load', { state: { ...EMPTY, started: true } });
    act('add', { items: chosen.map((food) => ({ food })) });
    go(place);
  };
  return (
    <main className="mx-auto max-w-2xl px-5 pt-5 pb-32">
      <a href={sample || pantry.length ? '#today' : '#home'} className="-ml-1 mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-soft"><ArrowLeft size={18} aria-hidden /> {t('Back', 'Indietro')}</a>
      <Title note={t('Touch what you have. Dates and portions start from usual values: you can change each one later.', 'Tocca quello che hai. Date e porzioni partono da valori comuni: poi puoi cambiarle una per una.')}>{t('What is in your kitchen?', 'Cosa c’è nella tua cucina?')}</Title>
      <FoodPicker chosen={chosen} onPick={toggle} />
      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-card px-5 pt-3 pb-[max(env(safe-area-inset-bottom),12px)]">
        <div className="mx-auto flex max-w-2xl gap-2.5">
          <Button look="quiet" className="flex-1" onClick={() => enter('receipt')}>{t('Use a receipt', 'Usa uno scontrino')}</Button>
          <Button className="flex-1" disabled={chosen.length === 0} onClick={() => enter('today')}>{t('Go on', 'Continua')}{chosen.length > 0 && ` (${chosen.length})`}</Button>
        </div>
      </div>
    </main>
  );
}
