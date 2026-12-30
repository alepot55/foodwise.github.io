import { ChefHat, Settings as Gear } from 'lucide-react';
import { useState } from 'react';
import RecipeSheet, { RecipeRow } from '../components/RecipeSheet.jsx';
import { Button, Emoji, Empty, Expiry, Section, Title, date, go, listOf, upper, weekday } from '../components/ui.jsx';
import { foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { SOON, byExpiry, daysBetween, suggest } from '../lib/kitchen.js';
import { RECIPE } from '../lib/recipes.js';
import { useKitchen } from '../lib/store.js';

export default function Today() {
  const { pantry, plan, today } = useKitchen();
  const [open, setOpen] = useState(null);
  const soon = pantry.filter((i) => i.expires >= today && daysBetween(today, i.expires) <= SOON).sort(byExpiry);
  const expired = pantry.filter((i) => i.expires < today).length;
  const ideas = suggest(pantry, today);
  const planned = plan.find((m) => m.day === today && m.recipe && !m.light);
  const best = (planned && ideas.find((s) => s.recipe.key === planned.recipe)) ?? ideas.find((s) => !s.recipe.light) ?? ideas[0];
  const day = upper(`${weekday(today, 'long')} ${date(today)}`);

  if (pantry.length === 0)
    return (
      <>
        <Title note={day} action={<Button look="icon" className="md:hidden" aria-label={t('Settings', 'Impostazioni')} onClick={() => go('settings')}><Gear size={19} /></Button>}>{t('What to cook today', 'Cosa cucinare oggi')}</Title>
        <Empty emoji="🧺" title={t('The pantry is empty', 'La dispensa è vuota')}>
          {t('Add what you have at home and the recipes that use it up appear here.', 'Aggiungi quello che hai in casa e qui compaiono le ricette per finirlo.')}
          <Button className="mt-4" onClick={() => go('start')}>{t('Add my food', 'Aggiungi i miei alimenti')}</Button>
        </Empty>
      </>
    );
  return (
    <>
      <Title note={day} action={<Button look="icon" className="md:hidden" aria-label={t('Settings', 'Impostazioni')} onClick={() => go('settings')}><Gear size={19} /></Button>}>{t('What to cook today', 'Cosa cucinare oggi')}</Title>
      <div className="grid gap-x-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {planned?.done && <p className="mb-4 rounded-2xl bg-mint px-4 py-3 text-sm font-semibold text-leaf">{t('Cooked today', 'Cucinato oggi')}: {nameOf(RECIPE[planned.recipe])}</p>}
          {best && !planned?.done && (
            <section className="mb-7 overflow-hidden rounded-3xl bg-mint p-5 md:p-7">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-leaf">{planned ? t('In your plan', 'Nel tuo piano') : t('The best use of what you have', 'Il modo migliore di usare quello che hai')}</p>
                  <h2 className="mt-1 text-2xl leading-tight font-extrabold">{nameOf(best.recipe)}</h2>
                  <p className="mt-2 text-sm">
                    {best.recipe.minutes} min.{best.urgent.length > 0 && ` ${t('Saves', 'Salva')} ${listOf(best.urgent.map((i) => i.food))}.`}
                  </p>
                </div>
                <span aria-hidden className="text-6xl md:text-7xl">{best.recipe.emoji}</span>
              </div>
              <Button className="mt-5 w-full md:w-auto" onClick={() => setOpen(best.recipe.key)}><ChefHat size={17} aria-hidden /> {t('Open the recipe', 'Apri la ricetta')}</Button>
            </section>
          )}
        </div>
        <Section title={t('Use these first', 'Da usare per primi')} action={<Button look="link" onClick={() => go('pantry')}>{t('Pantry', 'Dispensa')}</Button>}>
          {expired > 0 && (
            <button type="button" onClick={() => go('check')} className="mb-2.5 w-full rounded-2xl bg-rose px-4 py-3 text-left text-sm font-semibold text-red">
              {expired === 1 ? t('1 food is past its date. Check it', '1 alimento è oltre la data. Controllalo') : t(`${expired} foods are past their date. Check them`, `${expired} alimenti sono oltre la data. Controllali`)}
            </button>
          )}
          {soon.length === 0 && <p className="rounded-2xl border border-line bg-card p-4 text-sm text-soft">{t(`Nothing expires within ${SOON} days.`, `Niente scade entro ${SOON} giorni.`)}</p>}
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {soon.slice(0, 6).map((i) => (
              <li key={i.id} className="flex items-center gap-2.5 rounded-2xl border border-line bg-card p-2.5">
                <Emoji className="size-10 text-xl">{foodOf(i.food).emoji}</Emoji>
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1 lg:flex-row lg:items-center lg:justify-between">
                  <span className="text-sm leading-tight font-semibold">{i.label ?? nameOf(foodOf(i.food))}</span>
                  <Expiry item={i} today={today} />
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
      <Section title={t('More ideas from the pantry', 'Altre idee dalla dispensa')} action={<Button look="link" onClick={() => go('recipes')}>{t('All recipes', 'Tutte le ricette')}</Button>}>
        <ul className="grid gap-3 md:grid-cols-2">
          {ideas.filter((s) => s !== best).slice(0, 6).map((s) => <li key={s.recipe.key}><RecipeRow idea={s} onOpen={setOpen} /></li>)}
        </ul>
      </Section>
      {open && <RecipeSheet recipe={open} onClose={() => setOpen(null)} />}
    </>
  );
}
