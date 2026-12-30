import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { foodOf } from '../lib/foods.js';
import { locale, nameOf, t } from '../lib/i18n.js';
import { daysBetween, status } from '../lib/kitchen.js';

const cx = (...names) => names.filter(Boolean).join(' ');
export const go = (name) => { location.hash = name; };
export const euro = (n) => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR' }).format(n);
const format = (iso, options) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale(), { ...options, timeZone: 'UTC' });
export const weekday = (iso, style = 'short') => format(iso, { weekday: style });
export const date = (iso) => format(iso, { day: 'numeric', month: 'short' });
export const upper = (text) => text.charAt(0).toUpperCase() + text.slice(1);
export const portions = (n) => (n === 1 ? t('1 portion', '1 porzione') : t(`${n} portions`, `${n} porzioni`));
export const listOf = (keys) => keys.map((k) => nameOf(foodOf(k)).toLowerCase()).join(', ');

const PACK = { loaf: 'filone', head: 'testa', pcs: 'pz' };
/** A size as the language writes it: 4 pcs, 4 pz. */
export const size = (qty) => t(qty, qty.replace(/loaf|head|pcs/, (word) => PACK[word]));

export function when(iso, today) {
  const left = daysBetween(today, iso);
  if (left === -1) return t('Yesterday', 'Ieri');
  if (left < 0) return t(`${-left} days ago`, `${-left} giorni fa`);
  if (left === 0) return t('Today', 'Oggi');
  if (left === 1) return t('Tomorrow', 'Domani');
  return left < 60 ? t(`In ${left} days`, `Fra ${left} giorni`) : date(iso);
}

const TONES = { expired: 'bg-line text-ink', red: 'bg-rose text-red', amber: 'bg-honey text-amber', green: 'bg-mint text-leaf' };
export const Expiry = ({ item, today }) => (
  <span className={cx('rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', TONES[status(item, today)])}>{when(item.expires, today)}</span>
);

export const Title = ({ children, note, action }) => (
  <header className="mb-5 flex items-start justify-between gap-3">
    <div>
      <h1 className="text-[26px] leading-tight font-extrabold tracking-tight md:text-3xl">{children}</h1>
      {note && <p className="mt-1 text-sm text-soft">{note}</p>}
    </div>
    {action && <div className="flex shrink-0 gap-2">{action}</div>}
  </header>
);
export const Section = ({ title, action, children, className }) => (
  <section className={cx('mb-7', className)}>
    <div className="mb-2.5 flex min-h-8 items-center justify-between"><h2 className="text-base font-bold">{title}</h2>{action}</div>
    {children}
  </section>
);
export const Card = ({ className, ...rest }) => <div className={cx('rounded-2xl border border-line bg-card p-4', className)} {...rest} />;
export const Emoji = ({ children, className = 'size-12 text-2xl' }) => (
  <span aria-hidden className={cx('flex shrink-0 items-center justify-center rounded-xl bg-mint', className)}>{children}</span>
);

const LOOK = {
  main: 'bg-leaf text-on-leaf px-5', quiet: 'bg-mint text-leaf px-5', danger: 'bg-rose text-red px-5',
  link: 'text-leaf underline underline-offset-2 -mx-1 px-1', icon: 'bg-mint text-leaf w-11 px-0 rounded-xl',
};
export const Button = ({ look = 'main', className, ...rest }) => (
  <button type="button" className={cx('inline-flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-bold disabled:opacity-40', LOOK[look], className)} {...rest} />
);
export const Chip = ({ on, ...rest }) => (
  <button type="button" aria-pressed={on} className={cx('min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold', on ? 'border-leaf bg-leaf text-on-leaf' : 'border-line bg-card')} {...rest} />
);
export const Chips = ({ label, children }) => (
  <div role="group" aria-label={label} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:px-0">{children}</div>
);
export const INPUT = 'min-h-11 w-full rounded-xl border border-line bg-card px-3 text-base';
export const Field = ({ label, children }) => <label className="mb-3 block text-sm font-semibold">{label}<span className="mt-1 block font-normal">{children}</span></label>;

export const Stepper = ({ value, onChange, label, min = 1 }) => (
  <span role="group" aria-label={label} className="flex items-center gap-2">
    <Button look="icon" aria-label={t('One less', 'Uno in meno')} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={16} /></Button>
    <output className="w-7 text-center text-base font-bold">{value}</output>
    <Button look="icon" aria-label={t('One more', 'Uno in più')} onClick={() => onChange(value + 1)}><Plus size={16} /></Button>
  </span>
);

export const Empty = ({ emoji, title, children }) => (
  <Card className="flex flex-col items-center px-6 py-10 text-center">
    <span aria-hidden className="mb-3 text-5xl">{emoji}</span>
    <h2 className="mb-1 text-lg font-bold">{title}</h2>
    <div className="max-w-sm text-sm text-soft">{children}</div>
  </Card>
);

export const Logo = () => <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="size-8 rounded-lg" />;

/** How far, from 0 to 1. */
export const Bar = ({ part, tone = 'bg-leaf', track = 'bg-line' }) => (
  <span aria-hidden className={cx('block h-2.5 overflow-hidden rounded-full', track)}><span className={cx('block h-full rounded-full transition-[width]', tone)} style={{ width: `${part * 100}%` }} /></span>
);

/** A dialog of the browser, so that Escape, focus and the page behind work by themselves. */
export function Sheet({ title, onClose, children }) {
  const box = useRef(null);
  useEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={box}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === box.current && onClose()}
      className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-lg animate-rise overflow-y-auto rounded-t-3xl bg-card p-0 text-ink md:mb-auto md:rounded-3xl"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between bg-card px-5 pt-4 pb-2">
        <h2 className="text-xl font-bold">{title}</h2>
        <button type="button" aria-label={t('Close', 'Chiudi')} onClick={onClose} className="-mr-2 p-3"><X size={20} /></button>
      </div>
      <div className="px-5 pb-[max(env(safe-area-inset-bottom),24px)]">{children}</div>
    </dialog>
  );
}
