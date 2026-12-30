import { Card, Emoji, Empty, Section, Title, date, euro, upper, weekday } from '../components/ui.jsx';
import { foodOf } from '../lib/foods.js';
import { locale, nameOf, t } from '../lib/i18n.js';
import { addDays, totals } from '../lib/kitchen.js';
import { RECIPE } from '../lib/recipes.js';
import { useKitchen } from '../lib/store.js';

export default function Savings() {
  const { history, today } = useKitchen();
  const month = totals(history, addDays(today, -29));
  const days = Array.from({ length: 7 }, (_, n) => addDays(today, n - 6)).map((day) => ({ day, euro: totals(history.filter((h) => h.day === day), day).used }));
  const top = Math.max(...days.map((d) => d.euro), 0.01);
  const eaten = month.used + month.wasted > 0 ? Math.round((100 * month.used) / (month.used + month.wasted)) : null;
  const what = { used: t('Eaten', 'Mangiato'), wasted: t('Thrown away', 'Buttato'), meal: t('Cooked', 'Cucinato') };
  return (
    <>
      <Title note={t('The last 30 days, from the prices in the pantry', 'Gli ultimi 30 giorni, dai prezzi in dispensa')}>{t('Savings', 'Risparmio')}</Title>
      {history.length === 0 ? (
        <Empty emoji="🐷" title={t('It starts with the first meal', 'Si comincia dal primo pasto')}>
          {t('Every time you cook, eat or throw something away, its price is counted here. Foods from a receipt already have one.', 'Ogni volta che cucini, mangi o butti qualcosa, qui si conta il suo prezzo. Gli alimenti presi da uno scontrino ce l’hanno già.')}
        </Empty>
      ) : (
        <div className="grid gap-x-8 lg:grid-cols-2">
          <div>
            <div className="mb-3 rounded-3xl bg-mint p-6">
              <p className="text-sm font-semibold text-leaf">{t('Rescued: eaten in its last 2 days', 'Salvato: mangiato negli ultimi 2 giorni utili')}</p>
              <p className="mt-1 text-5xl font-extrabold tracking-tight">{euro(month.rescued)}</p>
            </div>
            <dl className="mb-7 grid grid-cols-3 gap-2.5 text-center">
              {[[t('Eaten', 'Mangiato'), euro(month.used)], [t('Thrown away', 'Buttato'), euro(month.wasted)], [t('Not wasted', 'Non sprecato'), eaten === null ? '-' : `${eaten}%`]].map(([name, value]) => (
                <div key={name} className="flex flex-col-reverse rounded-2xl border border-line bg-card px-1 py-3"><dt className="text-xs text-soft">{name}</dt><dd className="text-lg font-bold">{value}</dd></div>
              ))}
            </dl>
            <Section title={t('Food eaten, last 7 days', 'Cibo mangiato, ultimi 7 giorni')}>
              <Card>
                <ol className="flex h-40 items-end gap-2">
                  {days.map((d) => (
                    <li key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs text-soft">
                      {d.euro > 0 && <span className="font-semibold text-ink">{d.euro.toLocaleString(locale(), { maximumFractionDigits: 1 })}</span>}
                      <span aria-hidden className={`w-full rounded-t-lg ${d.euro ? 'bg-leaf' : 'bg-line'}`} style={{ height: `${(d.euro / top) * 70}%`, minHeight: 4 }} />
                      {upper(weekday(d.day))}
                    </li>
                  ))}
                </ol>
              </Card>
            </Section>
          </div>
          <Section title={t('Diary', 'Diario')}>
            <Card className="!py-1">
              <ul className="divide-y divide-line">
                {[...history].reverse().slice(0, 14).map((h, i) => (
                  <li key={i} className="flex items-center gap-3 py-2.5 text-sm">
                    <Emoji className="size-9 text-lg">{h.kind === 'meal' ? RECIPE[h.recipe]?.emoji ?? '🍽️' : foodOf(h.food).emoji}</Emoji>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{h.kind === 'meal' ? nameOf(RECIPE[h.recipe] ?? { name: ['A recipe', 'Una ricetta'] }) : nameOf(foodOf(h.food))}</span>
                      <span className={h.kind === 'wasted' ? 'text-red' : 'text-soft'}>{what[h.kind]}, {date(h.day)}</span>
                    </span>
                    {h.euro > 0 && <span className="font-semibold">{euro(h.euro)}</span>}
                  </li>
                ))}
              </ul>
            </Card>
          </Section>
        </div>
      )}
    </>
  );
}
