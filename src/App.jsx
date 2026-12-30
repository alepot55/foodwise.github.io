import { ArrowLeft, CalendarDays, ChefHat, PiggyBank, Refrigerator, Settings as Gear, ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, Logo, go } from './components/ui.jsx';
import { t } from './lib/i18n.js';
import { useKitchen } from './lib/store.js';
import Check from './screens/Check.jsx';
import Home from './screens/Home.jsx';
import Pantry from './screens/Pantry.jsx';
import Plan from './screens/Plan.jsx';
import Receipt from './screens/Receipt.jsx';
import Recipes from './screens/Recipes.jsx';
import Savings from './screens/Savings.jsx';
import Settings from './screens/Settings.jsx';
import Shop from './screens/Shop.jsx';
import Start from './screens/Start.jsx';
import Today from './screens/Today.jsx';

const TABS = [
  { key: 'today', name: ['Today', 'Oggi'], icon: ChefHat, screen: Today },
  { key: 'pantry', name: ['Pantry', 'Dispensa'], icon: Refrigerator, screen: Pantry },
  { key: 'plan', name: ['Plan', 'Piano'], icon: CalendarDays, screen: Plan },
  { key: 'shop', name: ['Shopping', 'Spesa'], icon: ShoppingCart, screen: Shop },
  { key: 'savings', name: ['Savings', 'Risparmio'], icon: PiggyBank, screen: Savings },
];
/** Screens reached from another one, and the tab they belong to. */
const INNER = {
  recipes: { screen: Recipes, from: 'today' }, receipt: { screen: Receipt, from: 'pantry' },
  check: { screen: Check, from: 'pantry' }, settings: { screen: Settings, from: 'today' },
};
/** Pages of their own, without the bar of the app. */
const OUTER = { home: Home, start: Start };

/** The address says which screen is open, so "back" and a reload do what they should. */
function usePlace(first) {
  const [hash, setHash] = useState(() => location.hash.slice(1));
  useEffect(() => {
    const move = () => { setHash(location.hash.slice(1)); scrollTo(0, 0); };
    addEventListener('hashchange', move);
    return () => removeEventListener('hashchange', move);
  }, []);
  return OUTER[hash] || INNER[hash] || TABS.some((tab) => tab.key === hash) ? hash : first;
}

export default function App() {
  const { started, sample } = useKitchen();
  const place = usePlace(started ? 'today' : 'home');
  const Outer = OUTER[place];
  if (Outer) return <><Outer /><Toast /></>;
  const inner = INNER[place];
  const tab = inner?.from ?? place;
  const Screen = inner?.screen ?? TABS.find((x) => x.key === place).screen;
  return (
    <div className="min-h-dvh md:pl-60">
      <nav
        aria-label={t('Sections', 'Sezioni')}
        className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-line bg-card pt-1.5 pb-[max(env(safe-area-inset-bottom),8px)] md:inset-y-0 md:right-auto md:w-60 md:flex-col md:justify-start md:gap-1 md:border-t-0 md:border-r md:p-4"
      >
        <a href="#home" className="mb-5 hidden items-center gap-2.5 px-2 text-xl font-extrabold tracking-tight md:flex"><Logo /> Foodwise</a>
        {TABS.map((x) => <Tab key={x.key} {...x} to={x.key} on={x.key === tab && place !== 'settings'} />)}
        <span className="mt-auto hidden md:block"><Tab to="settings" name={['Settings', 'Impostazioni']} icon={Gear} on={place === 'settings'} /></span>
      </nav>
      <main className="mx-auto max-w-5xl px-5 pt-5 pb-28 md:px-10 md:pt-9 md:pb-12">
        {sample && (
          <p className="mb-5 flex items-center gap-x-3 rounded-2xl border border-line bg-card px-4 py-1.5 text-sm text-soft">
            {t('An example kitchen.', 'Cucina di esempio.')}
            <Button look="link" onClick={() => go('start')}>{t('Start your own', 'Inizia la tua')}</Button>
          </p>
        )}
        {inner && <a href={`#${tab}`} className={`-ml-1 mb-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-soft ${place === 'settings' ? 'md:hidden' : ''}`}><ArrowLeft size={18} aria-hidden /> {t(...TABS.find((x) => x.key === tab).name)}</a>}
        <div key={place} className="animate-show"><Screen /></div>
      </main>
      <Toast />
    </div>
  );
}

const Tab = ({ name, icon: Icon, on, to }) => (
  <a
    href={`#${to}`}
    aria-current={on ? 'page' : undefined}
    className={`flex min-h-12 min-w-14 flex-col items-center gap-0.5 text-[11px] font-semibold md:min-h-11 md:flex-row md:gap-3 md:rounded-xl md:px-3 md:text-[15px] ${on ? 'text-leaf md:bg-mint' : 'text-soft hover:text-ink'}`}
  >
    <Icon size={23} strokeWidth={on ? 2.5 : 2} aria-hidden />{t(...name)}
  </a>
);

/** What just happened, and the way back. It leaves by itself after a while. */
function Toast() {
  const { toast, hush } = useKitchen();
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(hush, 6000);
    return () => clearTimeout(timer);
  }, [toast?.id]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-20 z-30 flex justify-center md:bottom-24">
      {toast && (
        <p key={toast.id} className="pointer-events-auto flex animate-rise items-center gap-3 rounded-2xl bg-ink py-1 pr-2 pl-4 text-sm text-page shadow-lg">
          {toast.say}
          <button type="button" onClick={toast.undo} className="min-h-11 px-3 font-bold underline underline-offset-2">{t('Undo', 'Annulla')}</button>
        </p>
      )}
    </div>
  );
}
