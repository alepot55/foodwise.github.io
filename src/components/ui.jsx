import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { daysBetween, status } from '../lib/kitchen.js';

export const euro = (n) => `€${n.toFixed(2)}`;
export const weekday = (iso, style = 'short') =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: style, timeZone: 'UTC' });
export const date = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export function when(item, today) {
  const left = daysBetween(today, item.expires);
  if (left < 0) return `${-left} ${left === -1 ? 'day' : 'days'} ago`;
  if (left < 2) return left ? 'Tomorrow' : 'Today';
  return left < 60 ? `In ${left} days` : date(item.expires);
}

const TONES = {
  expired: 'bg-neutral-200 text-ink', red: 'bg-red/10 text-red', amber: 'bg-amber/10 text-amber', green: 'bg-mint text-leaf',
};
export const Expiry = ({ item, today }) => (
  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[status(item, today)]}`}>
    {when(item, today)}
  </span>
);

export const Title = ({ children, note, action }) => (
  <header className="mb-4 flex items-start justify-between gap-3">
    <div>
      <h1 className="text-[22px] leading-tight font-extrabold tracking-tight">{children}</h1>
      {note && <p className="mt-1 text-[13px] text-soft">{note}</p>}
    </div>
    {action}
  </header>
);
export const Section = ({ title, children }) => (
  <section className="mb-6"><h2 className="mb-2.5 text-sm font-bold">{title}</h2>{children}</section>
);
export const Card = ({ className = '', ...rest }) => <div className={`rounded-2xl bg-white p-3.5 shadow-sm ${className}`} {...rest} />;
export const Button = ({ quiet, className = '', ...rest }) => (
  <button
    type="button"
    className={`flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold disabled:opacity-40 ${quiet ? 'bg-mint text-leaf' : 'bg-leaf text-white'} ${className}`}
    {...rest}
  />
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
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-md rounded-t-3xl bg-white p-0 text-ink backdrop:bg-black/40 md:mb-auto md:rounded-3xl"
    >
      <div className="p-5 pb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="-mr-2 p-2.5"><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
