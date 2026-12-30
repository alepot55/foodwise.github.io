import { Barcode, Camera, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, CATEGORY, foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { addDays, daysBetween, recognise } from '../lib/kitchen.js';
import { useKitchen } from '../lib/store.js';
import FoodPicker from './FoodPicker.jsx';
import { Button, Field, INPUT, Sheet, go } from './ui.jsx';

/** The ways a food gets in: from the list, from its barcode, from a receipt, or written by hand. */
export default function AddFood({ onClose }) {
  const { today, act } = useKitchen();
  const [step, setStep] = useState({ name: 'pick' });
  const [added, setAdded] = useState([]);
  const add = (item) => {
    act('add', { items: [item] });
    setAdded([...added, item.label ?? nameOf(foodOf(item.food))]);
    setStep({ name: 'pick' });
  };
  if (step.name === 'code') return <Sheet title={t('Barcode', 'Codice a barre')} onClose={onClose}><Scan onFound={(hint) => setStep({ name: 'write', hint })} /></Sheet>;
  if (step.name === 'write') return <Sheet title={t('A food of yours', 'Un tuo alimento')} onClose={onClose}><Write hint={step.hint} onAdd={add} /></Sheet>;
  return (
    <Sheet title={t('Add food', 'Aggiungi alimenti')} onClose={onClose}>
      <div className="mb-4 grid grid-cols-3 gap-2">
        {[[Barcode, t('Barcode', 'Codice a barre'), () => setStep({ name: 'code' })], [Camera, t('Receipt', 'Scontrino'), () => go('receipt')], [Plus, t('By hand', 'A mano'), () => setStep({ name: 'write' })]].map(([Icon, name, press]) => (
          <button key={name} type="button" onClick={press} className="flex min-h-18 flex-col items-center justify-center gap-1 rounded-2xl bg-mint p-2 text-center text-[13px] leading-tight font-bold text-leaf"><Icon size={20} aria-hidden />{name}</button>
        ))}
      </div>
      <FoodPicker
        onPick={(food) => add({ food })}
        none={(text) => <Button look="quiet" className="w-full" onClick={() => setStep({ name: 'write', hint: { name: text } })}>{t(`Add “${text}”`, `Aggiungi “${text}”`)}</Button>}
      />
      <div className="sticky bottom-0 bg-card pt-2 pb-1">
        <p role="status" className="mb-2 min-h-5 text-sm text-leaf">{added.length > 0 && `${t('Added', 'Aggiunti')}: ${added.join(', ')}. ${t('Touch them in the pantry to change the date.', 'Toccali in dispensa per cambiare la data.')}`}</p>
        <Button className="w-full" onClick={onClose}>{added.length ? t('Done', 'Fatto') : t('Close', 'Chiudi')}</Button>
      </div>
    </Sheet>
  );
}

function Write({ hint = {}, onAdd }) {
  const { today, act } = useKitchen();
  const known = hint.food && foodOf(hint.food);
  const [category, setCategory] = useState(known?.category ?? 'other');
  const save = (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const name = form.get('name').trim();
    const uses = Number(form.get('uses'));
    const expires = form.get('expires');
    const price = form.get('price') ? Number(form.get('price')) : null;
    let food = hint.food;
    if (!food) {
      food = `own-${crypto.randomUUID()}`;
      const days = Math.max(1, daysBetween(today, expires));
      act('food', { food: { key: food, name, emoji: CATEGORY[category].emoji, category, qty: hint.qty ?? '', uses, days, words: [name.toUpperCase()] } });
    }
    onAdd({ food, uses, expires, price, label: hint.food ? name : undefined });
  };
  return (
    <form onSubmit={save}>
      {known && <p className="mb-3 rounded-xl bg-mint px-3 py-2 text-sm text-leaf">{t('Recipes will use it as', 'Le ricette lo usano come')}: {known.emoji} {nameOf(known)}</p>}
      <Field label={t('Name', 'Nome')}><input name="name" required maxLength={60} pattern=".*\S.*" defaultValue={hint.name ?? ''} className={INPUT} /></Field>
      {!known && (
        <Field label={t('Kind', 'Tipo')}>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT}>{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{nameOf(c)}</option>)}</select>
        </Field>
      )}
      <Field label={t('Expires', 'Scade')}><input name="expires" type="date" required defaultValue={addDays(today, known?.days ?? 7)} className={INPUT} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Portions', 'Porzioni')}><input name="uses" type="number" inputMode="numeric" min={1} max={99} required defaultValue={known?.uses ?? 2} className={INPUT} /></Field>
        <Field label={t('Price in €, if you like', 'Prezzo in €, se vuoi')}><input name="price" type="number" inputMode="decimal" min={0} max={9999} step="0.01" className={INPUT} /></Field>
      </div>
      <Button type="submit" className="mt-1 w-full">{t('Add to the pantry', 'Aggiungi in dispensa')}</Button>
    </form>
  );
}

/** The product a barcode names, from Open Food Facts. Only the number is sent. */
export async function lookUp(code) {
  const answer = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_it,quantity,categories_tags`);
  if (!answer.ok && answer.status !== 404) throw new Error(`Open Food Facts: ${answer.status}`);
  const { product } = await answer.json();
  const name = product && (t(product.product_name, product.product_name_it) || product.product_name || product.product_name_it);
  if (!name) return null;
  const tags = (product.categories_tags ?? []).map((tag) => tag.replace(/^..:/, '').replaceAll('-', ' '));
  const hit = [name, ...tags.reverse()].map(recognise).find((r) => r?.sure === 'exact');
  return { name: name.slice(0, 60), qty: product.quantity ?? '', food: hit?.food };
}

function Scan({ onFound }) {
  const video = useRef(null);
  const [camera, setCamera] = useState('BarcodeDetector' in window ? 'starting' : 'none');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const ask = async (digits) => {
    setNote(t('Looking it up…', 'Lo cerco…'));
    try {
      const hint = await lookUp(digits);
      if (hint) onFound(hint);
      else setNote(t('Open Food Facts does not know this product. You can add it by hand.', 'Open Food Facts non conosce questo prodotto. Puoi aggiungerlo a mano.'));
    } catch {
      setNote(t('It takes a connection to look up a barcode.', 'Per cercare un codice serve la connessione.'));
    }
  };
  useEffect(() => {
    if (camera === 'none') return undefined;
    let stream;
    let timer;
    let over = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (over) return stream.getTracks().forEach((track) => track.stop());
        video.current.srcObject = stream;
        await video.current.play();
        setCamera('on');
        const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
        const look = async () => {
          const [hit] = await detector.detect(video.current).catch(() => []);
          if (over) return;
          if (hit) ask(hit.rawValue);
          else timer = setTimeout(look, 250);
        };
        look();
      } catch {
        if (!over) setCamera('none');
      }
      return undefined;
    })();
    return () => { over = true; clearTimeout(timer); stream?.getTracks().forEach((track) => track.stop()); };
  }, []);
  return (
    <>
      {camera !== 'none' && <video ref={video} muted playsInline aria-label={t('Camera', 'Fotocamera')} className="mb-4 aspect-[4/3] w-full rounded-2xl bg-ink object-cover" />}
      {camera === 'none' && <p className="mb-4 text-sm text-soft">{t('The camera cannot read barcodes in this browser. Type the number under the bars.', 'In questo browser la fotocamera non legge i codici. Scrivi il numero sotto le barre.')}</p>}
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(code); }}>
        <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} inputMode="numeric" minLength={8} maxLength={14} required aria-label={t('Number of the barcode', 'Numero del codice a barre')} placeholder="8076800195057" className={INPUT} />
        <Button type="submit">{t('Search', 'Cerca')}</Button>
      </form>
      <p role="status" className="my-3 min-h-5 text-sm font-semibold">{note}</p>
      <p className="text-xs text-soft">{t('The number, and nothing else, goes to Open Food Facts, a free database of products.', 'Il numero, e nient’altro, va a Open Food Facts, un archivio libero di prodotti.')}</p>
    </>
  );
}
