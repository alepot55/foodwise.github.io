import { Camera, X } from 'lucide-react';
import { useState } from 'react';
import { Bar, Button, Card, Emoji, Empty, INPUT, Section, Title, euro, go } from '../components/ui.jsx';
import { foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { addDays, readReceipt } from '../lib/kitchen.js';
import { useKitchen } from '../lib/store.js';

export const EXAMPLE = `LATTE FRESCO PS 1L       1,59
PETTO DI POLLO           5,48
SPINACI BUSTA            1,99
FRAGOLE 250G             2,49
UOVA X6                  2,10
PASTA PENNE 500G         0,95
DETERSIVO PIATTI         2,20
TOTALE EURO             16,80`;

/** The words in a photo. The reader is downloaded the first time; the photo stays on the device. */
async function readPhoto(file, onProgress) {
  const { createWorker, PSM } = await import('tesseract.js');
  const worker = await createWorker(['ita', 'eng'], 1, {
    logger: (m) => m.status === 'recognizing text' && onProgress(Math.round(m.progress * 100)),
  });
  try {
    // One block of text: otherwise the prices are read as a column of their own, away from their foods.
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
    return (await worker.recognize(file)).data.text;
  } finally {
    await worker.terminate();
  }
}

export default function Receipt() {
  const { today, act } = useKitchen();
  const [text, setText] = useState('');
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const read = (source) => {
    const { found, unknown } = readReceipt(source);
    setResult({ unknown, rows: found.map((f, id) => ({ ...f, id, expires: addDays(today, foodOf(f.food).days) })) });
  };
  const photo = async (event) => {
    const [file] = event.target.files;
    if (!file) return;
    setError('');
    setProgress(0);
    try {
      const words = await readPhoto(file, setProgress);
      setText(words);
      read(words);
    } catch {
      setError(t('The photo could not be read. The first time it needs a connection. You can also paste the text.', 'Non sono riuscito a leggere la foto. La prima volta serve la connessione. Puoi anche incollare il testo.'));
    }
    setProgress(null);
  };
  const edit = (id, change) => setResult({ ...result, rows: result.rows.map((r) => (r.id === id ? { ...r, ...change } : r)) });
  const add = () => {
    act('add', { items: result.rows.map(({ food, price, expires }) => ({ food, price, expires })) }, t(`${result.rows.length} foods added`, `${result.rows.length} alimenti aggiunti`));
    go('pantry');
  };

  if (progress !== null)
    return (
      <Empty emoji="🧾" title={t('Reading the photo', 'Leggo la foto')}>
        <div className="my-3 w-56"><Bar part={progress / 100} /></div>
        <p role="status">{progress === 0 ? t('Preparing the reader. The first time takes longer.', 'Preparo il lettore. La prima volta ci mette di più.') : `${progress}%`}</p>
      </Empty>
    );
  if (result)
    return (
      <div className="mx-auto max-w-2xl">
        <Title note={t('Check the dates: they start from how long each food usually keeps.', 'Controlla le date: partono da quanto dura di solito ogni alimento.')}>
          {result.rows.length === 1 ? t('1 food found', '1 alimento trovato') : t(`${result.rows.length} foods found`, `${result.rows.length} alimenti trovati`)}
        </Title>
        <ul className="mb-5 space-y-2.5">
          {result.rows.map((r) => (
            <li key={r.id}>
              <Card className="flex items-center gap-3 !p-3">
                <Emoji>{foodOf(r.food).emoji}</Emoji>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">{nameOf(foodOf(r.food))}{r.price !== null && <span className="ml-2 font-normal text-soft">{euro(r.price)}</span>}</span>
                  <span className="block truncate text-xs text-soft">{r.line}</span>
                  {r.sure === 'close' && <span className="block text-xs font-semibold text-amber">{t('Hard to read: is it right?', 'Si legge male: è giusto?')}</span>}
                  <input type="date" aria-label={`${t('Expiry of', 'Scadenza di')} ${nameOf(foodOf(r.food))}`} value={r.expires} onChange={(e) => e.target.value && edit(r.id, { expires: e.target.value })} className={`${INPUT} mt-1.5 !w-auto`} />
                </span>
                <button type="button" aria-label={`${t('Leave out', 'Lascia fuori')} ${nameOf(foodOf(r.food))}`} onClick={() => setResult({ ...result, rows: result.rows.filter((o) => o !== r) })} className="p-3 text-soft"><X size={18} /></button>
              </Card>
            </li>
          ))}
        </ul>
        {result.unknown.length > 0 && (
          <Section title={t('Lines left out', 'Righe lasciate fuori')}>
            <ul className="text-sm text-soft">{result.unknown.map((line, i) => <li key={i} className="py-0.5">{line}</li>)}</ul>
          </Section>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <Button look="quiet" onClick={() => setResult(null)}>{t('Back to the text', 'Torna al testo')}</Button>
          <Button disabled={result.rows.length === 0} onClick={add}>{t('Add to the pantry', 'Metti in dispensa')}</Button>
        </div>
      </div>
    );
  return (
    <div className="mx-auto max-w-2xl">
      <Title note={t('A photo, or the text of an online order. In English or Italian.', 'Una foto, o il testo di una spesa online. In italiano o in inglese.')}>{t('Read a receipt', 'Leggi uno scontrino')}</Title>
      {error && <p role="alert" className="mb-4 rounded-2xl bg-rose p-4 text-sm font-semibold text-red">{error}</p>}
      <label className="mb-6 flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-full bg-leaf font-bold text-on-leaf focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-leaf">
        <Camera size={18} aria-hidden /> {t('Take or choose a photo', 'Scatta o scegli una foto')}
        <input type="file" accept="image/*" onChange={photo} className="sr-only" />
      </label>
      <label className="mb-2 block text-sm font-bold" htmlFor="receipt">{t('Or paste the text', 'Oppure incolla il testo')}</label>
      <textarea id="receipt" rows={9} value={text} onChange={(e) => setText(e.target.value)} className={`${INPUT} mb-3 p-3 font-mono !text-sm`} />
      <div className="grid grid-cols-2 gap-2.5">
        <Button look="quiet" onClick={() => setText(EXAMPLE)}>{t('Use an example', 'Usa un esempio')}</Button>
        <Button disabled={!text.trim()} onClick={() => read(text)}>{t('Read it', 'Leggi')}</Button>
      </div>
    </div>
  );
}
