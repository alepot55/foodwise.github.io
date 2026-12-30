import { CalendarPlus, Clock, ShoppingCart, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { addDays, match, portion } from '../lib/kitchen.js';
import { RECIPE } from '../lib/recipes.js';
import { useKitchen } from '../lib/store.js';
import { Button, Chip, Expiry, Sheet, date, listOf, upper, weekday } from './ui.jsx';

const UNIT = { g: ' g', ml: ' ml', pcs: '' };

/** One recipe: what it takes, from the pantry or not, how it is made, and what can be done with it. */
export default function RecipeSheet({ recipe: key, onClose }) {
  const { pantry, plan, recipes, today, act } = useKitchen();
  const [planning, setPlanning] = useState(false);
  const recipe = RECIPE[key];
  if (!recipe) return null;
  const { taken, missing } = match(recipe, pantry, today);
  const name = nameOf(recipe);
  const done = (type, rest, say) => { act(type, rest, say); onClose(); };
  return (
    <Sheet title={name} onClose={onClose}>
      <p className="mb-4 flex items-center gap-1.5 text-sm text-soft"><Clock size={15} aria-hidden /> {recipe.minutes} min · {t('for two', 'per due')}</p>
      <ul className="mb-5 divide-y divide-line">
        {recipe.needs.map((food) => {
          const f = foodOf(food);
          const item = taken.find((i) => i.food === food);
          const each = portion(f);
          return (
            <li key={food} className="flex items-center gap-3 py-2.5 text-[15px]">
              <span aria-hidden className="text-xl">{f.emoji}</span>
              <span className="flex-1 font-medium">{nameOf(f)}{each && <span className="ml-2 text-sm font-normal text-soft">{each.amount}{UNIT[each.unit]}</span>}</span>
              {item ? <Expiry item={item} today={today} /> : <span className="text-xs font-semibold text-amber">{t('To buy', 'Da comprare')}</span>}
            </li>
          );
        })}
      </ul>
      {recipe.steps.length > 0 && (
        <ol className="mb-6 space-y-3">
          {recipe.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
              <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mint text-sm font-bold text-leaf">{i + 1}</span>
              <span>{typeof step === 'string' ? step : t(...step)}</span>
            </li>
          ))}
        </ol>
      )}
      <Button className="mb-2.5 w-full" disabled={taken.length === 0} onClick={() => done('cook', { recipe: key }, t(`${name}: cooked`, `${name}: cucinato`))}>
        {t('I cooked it', 'L’ho cucinata')}
      </Button>
      <p className="mb-4 text-center text-xs text-soft">{t('It takes one portion of each food out of the pantry.', 'Toglie dalla dispensa una porzione di ogni alimento.')}</p>
      <div className="flex flex-wrap gap-2.5">
        <Button look="quiet" className="flex-1" aria-expanded={planning} onClick={() => setPlanning(!planning)}><CalendarPlus size={16} aria-hidden /> {t('Put in the plan', 'Metti nel piano')}</Button>
        {missing.length > 0 && (
          <Button look="quiet" className="flex-1" onClick={() => done('want', { names: missing.map((k) => nameOf(foodOf(k))) }, t('Added to the shopping list', 'Aggiunto alla spesa'))}>
            <ShoppingCart size={16} aria-hidden /> {t('Buy what is missing', 'Compra quel che manca')}
          </Button>
        )}
      </div>
      {planning && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t('Day', 'Giorno')}>
          {Array.from({ length: 7 }, (_, n) => addDays(today, n)).map((day) => (
            <Chip key={day} on={plan.some((m) => m.day === day && m.recipe === key)} onClick={() => done('meal', { day, recipe: key }, `${name}: ${weekday(day, 'long')} ${date(day)}`)}>
              {upper(weekday(day))} {Number(day.slice(8))}
            </Chip>
          ))}
        </div>
      )}
      {recipes.some((r) => r.key === key) && (
        <Button look="danger" className="mt-4 w-full" onClick={() => done('unrecipe', { recipe: key }, t(`${name}: deleted`, `${name}: eliminata`))}><Trash2 size={16} aria-hidden /> {t('Delete my recipe', 'Elimina la mia ricetta')}</Button>
      )}
    </Sheet>
  );
}

/** A recipe in a list: what it saves, how long it takes, what is missing. */
export function RecipeRow({ idea, onOpen }) {
  const { recipe, urgent, missing } = idea;

  return (
    <button type="button" onClick={() => onOpen(recipe.key)} className="flex h-full w-full gap-3.5 rounded-2xl border border-line bg-card p-3 text-left hover:border-leaf">
      <span aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-mint text-3xl">{recipe.emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-tight font-bold">{nameOf(recipe)}</span>
        {urgent.length > 0 && <span className="mt-1 block text-[13px] text-leaf">{t('Saves', 'Salva')} {listOf(urgent.map((i) => i.food))}</span>}
        <span className="mt-1 block text-[13px] text-soft">
          {recipe.minutes} min{missing.length > 0 && <> · <span className="text-amber">{t('To buy', 'Da comprare')}: {listOf(missing)}</span></>}
        </span>
      </span>
    </button>
  );
}
