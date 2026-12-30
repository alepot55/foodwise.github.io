import { ArrowRight, Barcode, Camera, Check, ListPlus, Lock, WifiOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, Chip, Emoji, Expiry, Logo, euro, go, listOf, portions, size, upper, weekday } from '../components/ui.jsx';
import { FOODS, foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { byExpiry, followPlan, planKitchen, rank, readReceipt, shoppingList } from '../lib/kitchen.js';
import { RECIPE, RECIPES } from '../lib/recipes.js';
import { sample, useKitchen } from '../lib/store.js';
import { EXAMPLE } from './Receipt.jsx';

/** What Foodwise is, for who opens it the first time. Every panel runs the same code as the app, on the example kitchen. */
export default function Home() {
  const { started, settings, set, today, act } = useKitchen();
  const { pantry } = useMemo(() => sample(today), [today]);
  const plan = useMemo(() => planKitchen(pantry, today), [pantry, today]);
  const enter = started
    ? <Button className="min-h-13 !px-7 text-base" onClick={() => go('today')}>{t('Open my kitchen', 'Apri la mia cucina')} <ArrowRight size={18} aria-hidden /></Button>
    : (
      <>
        <Button className="min-h-13 !px-7 text-base" onClick={() => go('start')}>{t('Start with my food', 'Inizia dai miei alimenti')} <ArrowRight size={18} aria-hidden /></Button>
        <Button look="quiet" className="min-h-13 !px-7 text-base" onClick={() => { act('load', { state: sample(today) }); go('today'); }}>{t('Try an example kitchen', 'Prova una cucina di esempio')}</Button>
      </>
    );
  return (
    <div className="overflow-x-clip">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
        <span className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight"><Logo /> Foodwise</span>
        <span className="flex gap-1.5" role="group" aria-label={t('Language', 'Lingua')}>
          <Chip on={settings.lang === 'en'} title="English" onClick={() => set({ lang: 'en' })}>EN</Chip>
          <Chip on={settings.lang === 'it'} title="Italiano" onClick={() => set({ lang: 'it' })}>IT</Chip>
        </span>
      </header>
      <main className="mx-auto max-w-6xl px-5 md:px-8">
        <section className="grid items-center gap-10 pt-8 pb-16 md:pt-14 md:pb-24 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h1 className="text-[42px] leading-[1.05] font-extrabold tracking-tight text-balance md:text-6xl">{t('Eat it before it expires', 'Mangialo prima che scada')}</h1>
            <p className="mt-5 max-w-lg text-lg text-soft">
              {t('Foodwise knows what is in your kitchen and when it expires. It tells you what to cook today, plans the week and writes the shopping list.', 'Foodwise sa cosa c’è nella tua cucina e quando scade. Ti dice cosa cucinare oggi, pianifica la settimana e scrive la lista della spesa.')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">{enter}</div>
            <p className="mt-4 text-sm text-soft">{t('Free, no account, works offline.', 'Gratis, senza account, funziona anche offline.')}</p>
          </div>
          <TonightDemo pantry={pantry} today={today} />
        </section>

        <Panel title={t('Food gets in fast', 'Aggiungere è veloce')} demo={<ReceiptDemo />}
          text={t('Paste a receipt or take a photo of it: Foodwise finds the foods, their prices and a first expiry date. Try it here: change the text.', 'Incolla uno scontrino o fotografalo: Foodwise trova gli alimenti, i prezzi e una prima data di scadenza. Provalo qui: cambia il testo.')}
          points={[[Camera, t('Receipts in English and Italian', 'Scontrini in italiano e in inglese')], [Barcode, t('Barcodes, from the free database Open Food Facts', 'Codici a barre, dall’archivio libero Open Food Facts')], [ListPlus, t(`${FOODS.length} foods to touch, and any other by hand`, `${FOODS.length} alimenti da toccare, e tutti gli altri a mano`)]]} />
        <Panel flip title={t('The plan looks at the whole week', 'Il piano guarda tutta la settimana')} demo={<PlanDemo pantry={pantry} plan={plan} today={today} />}
          text={t('Choosing one day at a time, you can use tonight what only tomorrow’s recipe would have saved. Foodwise compares many whole weeks and keeps the one that lets the least expire, with little to buy.', 'Scegliendo un giorno alla volta puoi usare stasera quello che solo la ricetta di domani avrebbe salvato. Foodwise confronta molte settimane intere e tiene quella che fa scadere meno, comprando poco.')}
          points={[[Check, t('You can change any day by hand', 'Puoi cambiare a mano ogni giorno')], [Check, t(`${RECIPES.length} recipes with their steps, and your own`, `${RECIPES.length} ricette con i passaggi, più le tue`)]]} />
        <Panel title={t('You buy only what is missing', 'Compri solo quello che manca')} demo={<ShopDemo pantry={pantry} plan={plan} />}
          text={t('The list comes from the plan, minus what is already in the pantry. Tick it in the shop, and one touch puts everything away with its date.', 'La lista nasce dal piano, meno quello che c’è già in dispensa. La spunti al supermercato e con un tocco metti via tutto, con la sua data.')}
          points={[[Check, t('Add anything else you need', 'Aggiungi anche altro')], [Check, t('Send it to who does the shopping', 'Mandala a chi fa la spesa')]]} />

        <section className="mb-16 grid gap-4 md:mb-24 md:grid-cols-2">
          {[
            [Lock, t('Your kitchen stays yours', 'La tua cucina resta tua'), t('Pantry, plan and prices are saved in this browser only. Photos are read on your device. You can save a copy in a file when you like.', 'Dispensa, piano e prezzi si salvano solo in questo browser. Le foto si leggono sul tuo dispositivo. Quando vuoi salvi una copia in un file.')],
            [WifiOff, t('It opens without a connection', 'Si apre senza connessione'), t('Add it to the home screen and it works like any app, in the shop with no signal too. A connection is for barcodes and for the first photo.', 'Aggiungila alla schermata Home e funziona come le altre app, anche al supermercato senza campo. La connessione serve per i codici a barre e per la prima foto.')],
          ].map(([Icon, title, text]) => (
            <div key={title} className="rounded-3xl bg-mint p-7">
              <Icon size={26} className="mb-4 text-leaf" aria-hidden /><h2 className="mb-2 text-xl font-bold">{title}</h2><p className="text-[15px] leading-relaxed">{text}</p>
            </div>
          ))}
        </section>

        <section className="mx-auto mb-16 max-w-3xl md:mb-24">
          <h2 className="mb-5 text-3xl font-extrabold tracking-tight">{t('Good to know', 'Buono a sapersi')}</h2>
          {[
            [t('Where do the expiry dates come from?', 'Da dove vengono le scadenze?'), t('From usual values, set by hand for each food: chicken 2 days, milk 7, pasta a year. They are a starting point. The date on the pack is the one that counts, and you can put it in with one touch.', 'Da valori comuni, messi a mano per ogni alimento: pollo 2 giorni, latte 7, pasta un anno. Sono un punto di partenza. Conta la data sulla confezione, e la inserisci con un tocco.')],
            [t('What is a portion?', 'Cos’è una porzione?'), t('What one meal for two takes from a pack. A pack of chicken is 2 portions, one of pasta 5. Cooking a recipe takes one of each food.', 'Quello che un pasto per due prende da una confezione. Una confezione di pollo è 2 porzioni, una di pasta 5. Cucinare una ricetta ne toglie una per alimento.')],
            [t('How does it count what I save?', 'Come conta quello che risparmio?'), t('With the price you paid. Food eaten in its last 2 days counts as rescued, food thrown away counts as lost. Without a price, a food is not counted.', 'Con il prezzo che hai pagato. Il cibo mangiato negli ultimi 2 giorni utili conta come salvato, quello buttato come perso. Senza prezzo, un alimento non si conta.')],
            [t('And if the photo is read wrong?', 'E se la foto viene letta male?'), t('Nothing enters the pantry before you have seen it. Doubtful words are marked, and lines that are not food are listed apart.', 'Niente entra in dispensa prima che tu l’abbia visto. Le parole dubbie sono segnate, e le righe che non sono cibo stanno a parte.')],
          ].map(([ask, answer]) => (
            <details key={ask} className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-semibold">{ask}<span aria-hidden className="text-2xl font-normal text-leaf group-open:rotate-45">+</span></summary>
              <p className="pb-5 text-[15px] leading-relaxed text-soft">{answer}</p>
            </details>
          ))}
        </section>

        <section className="mb-12 rounded-3xl border border-line bg-card px-6 py-12 text-center">
          <h2 className="mb-6 text-3xl font-extrabold tracking-tight">{t('What is in your fridge?', 'Cosa c’è nel tuo frigo?')}</h2>
          <div className="flex flex-wrap justify-center gap-3">{enter}</div>
        </section>
      </main>
      <footer className="border-t border-line px-5 py-6 text-center text-sm text-soft">
        <p className="mb-1">{t('It began as a team project, winner of Huawei’s Tech4Good in Italy in 2024.', 'È nata come progetto di gruppo, vincitore del Tech4Good di Huawei in Italia nel 2024.')}</p>
        <a className="underline underline-offset-2" href="https://github.com/alepot55/foodwise.github.io">{t('The code is open, on GitHub', 'Il codice è aperto, su GitHub')}</a>
      </footer>
    </div>
  );
}

const Panel = ({ title, text, points, demo, flip }) => (
  <section className="mb-16 grid items-center gap-8 md:mb-24 lg:grid-cols-2 lg:gap-14">
    <div className={flip ? 'lg:order-2' : ''}>
      <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-balance md:text-4xl">{title}</h2>
      <p className="mt-4 text-[17px] leading-relaxed text-soft">{text}</p>
      <ul className="mt-5 space-y-2.5">
        {points.map(([Icon, point]) => <li key={point} className="flex items-center gap-3 text-[15px] font-semibold"><Icon size={19} className="shrink-0 text-leaf" aria-hidden />{point}</li>)}
      </ul>
    </div>
    <div className="min-w-0 rounded-3xl border border-line bg-card p-4 md:p-6">{demo}</div>
  </section>
);

function TonightDemo({ pantry, today }) {
  const [gone, setGone] = useState([]);
  const left = pantry.filter((i) => !gone.includes(i.id)).sort(byExpiry);
  const best = rank(left, today)[0];
  return (
    <div className="rounded-3xl border border-line bg-card p-4 md:p-6">
      <p className="mb-3 text-sm text-soft">{t('Take a food away: the advice changes.', 'Togli un alimento: il consiglio cambia.')}</p>
      <ul className="mb-4 grid grid-cols-2 gap-2">
        {[...pantry].sort(byExpiry).slice(0, 6).map((i) => {
          const off = gone.includes(i.id);
          return (
            <li key={i.id}>
              <button type="button" aria-pressed={!off} onClick={() => setGone(off ? gone.filter((id) => id !== i.id) : [...gone, i.id])} className={`flex h-full w-full flex-wrap items-center gap-2 rounded-2xl border border-line p-2.5 text-left ${off ? 'opacity-40' : ''}`}>
                <span aria-hidden className="text-2xl">{foodOf(i.food).emoji}</span>
                <span className={`flex-1 text-sm leading-tight font-semibold ${off ? 'line-through' : ''}`}>{nameOf(foodOf(i.food))}</span>
                <Expiry item={i} today={today} />
              </button>
            </li>
          );
        })}
      </ul>
      <div key={best.recipe.key} aria-live="polite" className="flex animate-show items-center gap-4 rounded-2xl bg-mint p-4">
        <span aria-hidden className="text-5xl">{best.recipe.emoji}</span>
        <div>
          <p className="text-sm font-semibold text-leaf">{t('Tonight', 'Stasera')}</p>
          <p className="text-xl leading-tight font-extrabold">{nameOf(best.recipe)}</p>
          {best.urgent.length > 0 && <p className="mt-1 text-sm">{t('Saves', 'Salva')} {listOf(best.urgent.map((i) => i.food))}</p>}
        </div>
      </div>
    </div>
  );
}

function ReceiptDemo() {
  const [text, setText] = useState(EXAMPLE);
  const { found, unknown } = readReceipt(text);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <textarea aria-label={t('Text of a receipt', 'Testo di uno scontrino')} rows={9} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="w-full resize-none rounded-xl border border-dashed border-soft bg-page p-3 font-mono text-[11px] leading-relaxed" />
      <ul aria-live="polite" className="space-y-1.5 text-sm">
        {found.map((f, i) => (
          <li key={i} className="flex items-center gap-2.5"><span aria-hidden className="text-lg">{foodOf(f.food).emoji}</span><span className="flex-1 font-semibold">{nameOf(foodOf(f.food))}</span>{f.price !== null && <span className="text-soft">{euro(f.price)}</span>}</li>
        ))}
        {unknown.length > 0 && <li className="pt-1 text-xs text-soft">{t('Left out', 'Lasciato fuori')}: {unknown.map((u) => u.replace(/\s+[\d.,]+.*$/, '').toLowerCase()).join(', ')}</li>}
      </ul>
    </div>
  );
}

function PlanDemo({ pantry, plan, today }) {
  const [on, setOn] = useState(true);
  const { days, without, after } = followPlan(plan, pantry, today);
  const now = on ? after : without;
  return (
    <>
      <div className="mb-4 flex gap-2" role="group" aria-label={t('Compare', 'Confronta')}>
        <Chip on={!on} onClick={() => setOn(false)}>{t('Cooking nothing', 'Senza cucinare')}</Chip>
        <Chip on={on} onClick={() => setOn(true)}>{t('With the plan', 'Con il piano')}</Chip>
      </div>
      <p aria-live="polite" className="mb-1 text-4xl font-extrabold tracking-tight">{portions(now.uses)}</p>
      <p className="mb-4 text-sm text-soft">{t(`expire this week in the example kitchen, worth ${euro(now.euro)}`, `in scadenza questa settimana nella cucina di esempio, per ${euro(now.euro)}`)}</p>
      <ol className="space-y-1.5">
        {days.map(({ day, meal, light }) => (
          <li key={day} className={`flex items-center gap-3 text-sm ${on ? '' : 'opacity-30'}`}>
            <span className="w-9 text-soft">{upper(weekday(day))}</span><Emoji className="size-8 text-lg">{on && meal ? RECIPE[meal.recipe].emoji : ''}</Emoji>
            <span className="flex-1 font-semibold">{on && meal ? nameOf(RECIPE[meal.recipe]) : '-'}</span>
            {on && light && <span title={nameOf(RECIPE[light.recipe])} className="text-soft">+ {RECIPE[light.recipe].emoji}<span className="sr-only">{nameOf(RECIPE[light.recipe])}</span></span>}
          </li>
        ))}
      </ol>
    </>
  );
}

function ShopDemo({ pantry, plan }) {
  const [bought, setBought] = useState([]);
  const rows = shoppingList(plan, pantry);
  return (
    <ul className="space-y-2">
      {rows.map((r) => {
        const on = bought.includes(r.food);
        return (
          <li key={r.food}>
            <button type="button" role="checkbox" aria-checked={on} onClick={() => setBought(on ? bought.filter((b) => b !== r.food) : [...bought, r.food])} className="flex min-h-13 w-full items-center gap-3 rounded-2xl border border-line px-3 text-left">
              <span aria-hidden className={`flex size-6 items-center justify-center rounded-lg ${on ? 'bg-leaf text-on-leaf' : 'border-2 border-soft'}`}>{on && <Check size={15} />}</span>
              <span className={`flex-1 font-semibold ${on ? 'text-soft line-through' : ''}`}>{foodOf(r.food).emoji} {nameOf(foodOf(r.food))}</span>
              <span className="text-sm text-soft">{size(foodOf(r.food).qty)}</span>
            </button>
          </li>
        );
      })}
      {rows.length === 0 && <li className="p-4 text-sm text-soft">{t('This week the example kitchen needs nothing.', 'Questa settimana alla cucina di esempio non serve niente.')}</li>}
    </ul>
  );
}
