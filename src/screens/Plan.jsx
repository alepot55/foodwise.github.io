import { Pencil, ShoppingCart, Sparkles } from 'lucide-react';
import { useState } from 'react';
import RecipeSheet, { RecipeRow } from '../components/RecipeSheet.jsx';
import { Bar, Button, Emoji, Empty, INPUT, Sheet, Title, date, euro, go, listOf, portions, upper, weekday } from '../components/ui.jsx';
import { nameOf, t } from '../lib/i18n.js';
import { followPlan, plain, rank } from '../lib/kitchen.js';
import { RECIPE } from '../lib/recipes.js';
import { useKitchen } from '../lib/store.js';

export default function Plan() {
  const { plan, pantry, today, act } = useKitchen();
  const [choosing, setChoosing] = useState(null);
  const [open, setOpen] = useState(null);
  const { days, without, after } = followPlan(plan, pantry, today);
  const planned = days.some((d) => d.meal ?? d.light);
  const make = () => act('plan', {}, planned ? t('A new plan', 'Un piano nuovo') : t('The week is planned', 'Settimana pianificata'));
  const day = (d, style) => `${upper(weekday(d, style))} ${date(d)}`;
  return (
    <>
      <Title
        note={t(`${date(today)} to ${date(days[6].day)}, a meal a day`, `Dal ${date(today)} al ${date(days[6].day)}, un pasto al giorno`)}
        action={planned && <Button look="quiet" onClick={() => go('shop')}><ShoppingCart size={16} aria-hidden /> {t('Shopping', 'Spesa')}</Button>}
      >
        {t('Plan of the week', 'Piano della settimana')}
      </Title>
      {pantry.length === 0 && !planned ? (
        <Empty emoji="🗓️" title={t('Nothing to plan with', 'Niente con cui pianificare')}>
          {t('The plan starts from what is in the pantry.', 'Il piano parte da quello che c’è in dispensa.')}
          <div><Button className="mt-4" onClick={() => go('start')}>{t('Add my food', 'Aggiungi i miei alimenti')}</Button></div>
        </Empty>
      ) : (
        <>
          <div className="mb-5 rounded-3xl bg-mint p-5 md:flex md:items-center md:gap-8">
            <div className="flex-1 space-y-2.5">
              <Lost name={t('Cooking nothing', 'Senza cucinare')} lost={without} top={without.uses} />
              {planned && <Lost name={t('With this plan', 'Con questo piano')} lost={after} top={without.uses} good />}
            </div>
            <Button className="mt-4 w-full md:mt-0 md:w-auto" onClick={make}><Sparkles size={16} aria-hidden /> {planned ? t('Plan again', 'Rifai il piano') : t('Plan the week', 'Pianifica la settimana')}</Button>
          </div>
          <ul className="grid gap-2.5 lg:grid-cols-2">
            {days.map(({ day: d, meal, light, missing }) => (
              <li key={d} className="flex min-w-0 items-center rounded-2xl border border-line bg-card hover:border-leaf">
                <button type="button" onClick={() => (meal?.recipe ? setOpen(meal.recipe) : setChoosing(d))} className="flex min-w-0 flex-1 items-center gap-3 p-2.5 text-left">
                  <span className="w-11 text-center text-xs text-soft">{upper(weekday(d))}<b className="block text-lg leading-tight text-ink">{Number(d.slice(8))}</b></span>
                  <Emoji>{meal?.recipe ? RECIPE[meal.recipe].emoji : '+'}</Emoji>
                  <span className="min-w-0 flex-1 text-[15px] leading-tight font-semibold">
                    {meal?.recipe ? nameOf(RECIPE[meal.recipe]) : <span className="font-normal text-soft">{t('Choose a recipe', 'Scegli una ricetta')}</span>}
                    {meal?.done && <span className="mt-0.5 block text-[13px] font-medium text-leaf">{t('Cooked', 'Cucinato')}</span>}
                    {missing.length > 0 && <span className="mt-0.5 block text-[13px] font-medium text-amber">{t('To buy', 'Da comprare')}: {listOf(missing)}</span>}
                  </span>
                </button>
                {light && <button type="button" title={nameOf(RECIPE[light.recipe])} aria-label={`${t('Also', 'Anche')}: ${nameOf(RECIPE[light.recipe])}`} onClick={() => setOpen(light.recipe)} className={`flex h-11 shrink-0 items-center gap-0.5 rounded-xl px-2 text-xl ${light.done ? 'opacity-40' : 'bg-mint'}`}><span aria-hidden className="text-sm font-bold text-leaf">+</span>{RECIPE[light.recipe].emoji}</button>}
                {meal?.recipe && !meal.done && <button type="button" aria-label={t(`Change ${day(d, 'long')}`, `Cambia ${day(d, 'long')}`)} onClick={() => setChoosing(d)} className="flex size-12 shrink-0 items-center justify-center text-soft hover:text-leaf"><Pencil size={17} /></button>}
              </li>
            ))}
          </ul>
        </>
      )}
      {open && <RecipeSheet recipe={open} onClose={() => setOpen(null)} />}
      {choosing && <Choose title={day(choosing, 'long')} day={choosing} onClose={() => setChoosing(null)} />}
    </>
  );
}

const Lost = ({ name, lost, top, good }) => (
  <div>
    <p className="mb-1 flex justify-between gap-3 text-sm"><span>{name}</span><b>{t(`${portions(lost.uses)} ${lost.uses === 1 ? 'expires' : 'expire'}`, `${lost.uses === 1 ? 'scade' : 'scadono'} ${portions(lost.uses)}`)}{lost.euro > 0 && `, ${euro(lost.euro)}`}</b></p>
    <Bar part={top ? lost.uses / top : 0} tone={good ? 'bg-leaf' : 'bg-red'} track="bg-card" />
  </div>
);

function Choose({ title, day, onClose }) {
  const { pantry, act } = useKitchen();
  const [text, setText] = useState('');
  const pick = (recipe) => { act('meal', { day, recipe }); onClose(); };
  return (
    <Sheet title={title} onClose={onClose}>
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label={t('Search a recipe', 'Cerca una ricetta')} placeholder={t('Search a recipe', 'Cerca una ricetta')} className={`${INPUT} mb-3`} />
      <Button look="quiet" className="mb-3 w-full" onClick={() => pick(null)}>{t('Leave the day free', 'Lascia libero il giorno')}</Button>
      <ul className="space-y-2.5">
        {rank(pantry, day).filter((s) => !s.recipe.light && plain(nameOf(s.recipe)).includes(plain(text))).map((s) => <li key={s.recipe.key}><RecipeRow idea={s} onOpen={pick} /></li>)}
      </ul>
    </Sheet>
  );
}
