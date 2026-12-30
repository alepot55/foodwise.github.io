import { ArrowLeft, CalendarDays, ChefHat, PiggyBank, Refrigerator, ShoppingCart } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useKitchen } from './lib/store.js';
import Check from './screens/Check.jsx';
import Cook from './screens/Cook.jsx';
import Pantry from './screens/Pantry.jsx';
import Plan from './screens/Plan.jsx';
import Receipt from './screens/Receipt.jsx';
import Savings from './screens/Savings.jsx';
import Shop from './screens/Shop.jsx';

const TABS = [
  { key: 'cook', label: 'Cook', icon: ChefHat, screen: Cook },
  { key: 'pantry', label: 'Pantry', icon: Refrigerator, screen: Pantry },
  { key: 'plan', label: 'Plan', icon: CalendarDays, screen: Plan },
  { key: 'shop', label: 'Shop', icon: ShoppingCart, screen: Shop },
  { key: 'savings', label: 'Savings', icon: PiggyBank, screen: Savings },
];
const INNER = { receipt: { screen: Receipt, from: 'pantry' }, check: { screen: Check, from: 'savings' } };
const here = () => {
  const name = location.hash.slice(1);
  return INNER[name] || TABS.some((t) => t.key === name) ? name : 'cook';
};

export default function App() {
  const kitchen = useKitchen();
  const [place, setPlace] = useState(here);
  const page = useRef(null);
  // The address says which screen is open, so "back" and a reload do what they should.
  useEffect(() => {
    const move = () => setPlace(here());
    addEventListener('hashchange', move);
    return () => removeEventListener('hashchange', move);
  }, []);
  useEffect(() => { page.current.scrollTo(0, 0); }, [place]);
  const go = (name) => { location.hash = name; };
  const inner = INNER[place];
  const Screen = inner?.screen ?? TABS.find((t) => t.key === place).screen;
  return (
    <div className="flex h-dvh items-center justify-center bg-page text-ink md:bg-neutral-200">
      <div className="flex h-full w-full flex-col overflow-hidden bg-page md:h-[844px] md:max-h-[96dvh] md:w-[390px] md:rounded-[40px] md:shadow-2xl">
        <main ref={page} className="no-scrollbar flex-1 overflow-y-auto px-5 pt-5">
          {inner && <button type="button" onClick={() => go(inner.from)} className="-ml-2 mb-1 flex min-h-11 items-center gap-1.5 px-2 text-sm font-medium"><ArrowLeft size={18} aria-hidden /> Back</button>}
          {kitchen.sample && !inner && (
            <p className="mb-4 rounded-xl bg-white p-2.5 text-xs text-soft">A sample kitchen, to try things on. <button type="button" className="py-1 font-bold text-leaf underline" onClick={() => go('savings')}>Start your own</button></p>
          )}
          <Screen kitchen={kitchen} go={go} />
        </main>
        <nav aria-label="Sections" className="flex justify-around border-t border-neutral-200 bg-white pt-1.5 pb-[max(env(safe-area-inset-bottom),12px)]">
          {TABS.map(({ key, label, icon: Icon }) => {
            const on = key === (inner?.from ?? place);
            return (
              <a key={key} href={`#${key}`} aria-current={on ? 'page' : undefined} className={`flex min-h-11 min-w-14 flex-col items-center gap-0.5 text-[11px] font-semibold ${on ? 'text-leaf' : 'text-soft'}`}>
                <Icon size={23} strokeWidth={on ? 2.5 : 2} aria-hidden />{label}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
