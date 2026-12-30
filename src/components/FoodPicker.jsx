import { Check } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES, FOOD } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { plain } from '../lib/kitchen.js';
import { INPUT } from './ui.jsx';

/** Every known food, to search and touch. `chosen` ones carry a tick; `none` is what to show when a search finds nothing. */
export default function FoodPicker({ chosen = [], onPick, none }) {
  const [text, setText] = useState('');
  const found = Object.values(FOOD).filter((f) => plain(`${nameOf(f)} ${f.words.join(' ')}`).includes(plain(text)));
  return (
    <div className="mb-4">
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label={t('Search a food', 'Cerca un alimento')} placeholder={t('Search a food', 'Cerca un alimento')} className={`${INPUT} mb-3`} />
      {CATEGORIES.map((c) => ({ c, foods: found.filter((f) => f.category === c.key) })).filter((g) => g.foods.length > 0).map(({ c, foods }) => (
        <section key={c.key} className="mb-3">
          <h2 className="mb-1.5 text-xs font-bold text-soft">{nameOf(c)}</h2>
          <ul className="flex flex-wrap gap-2">
            {foods.map((f) => {
              const on = chosen.includes(f.key);
              return (
                <li key={f.key}>
                  <button type="button" aria-pressed={on} onClick={() => onPick(f.key)} className={`flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium ${on ? 'border-leaf bg-mint text-leaf' : 'border-line bg-card'}`}>
                    <span aria-hidden>{f.emoji}</span>{nameOf(f)}{on && <Check size={15} aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {found.length === 0 && (none?.(text.trim()) ?? <p className="text-sm text-soft">{t('Not in the list.', 'Non è nella lista.')}</p>)}
    </div>
  );
}
