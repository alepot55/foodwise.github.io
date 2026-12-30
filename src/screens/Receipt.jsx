import { Camera, X } from 'lucide-react';
import { useState } from 'react';
import { Button, Card, Section, Title, euro } from '../components/ui.jsx';
import { FOOD } from '../lib/foods.js';
import { addDays, readReceipt } from '../lib/kitchen.js';

const EXAMPLE = `LATTE FRESCO PS 1L       1,59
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

export default function Receipt({ kitchen, go }) {
  const { today, act } = kitchen;
  const [text, setText] = useState('');
  const [state, setState] = useState({ step: 'write' });

  const read = (source) => {
    const { found, unknown } = readReceipt(source);
    setState({ step: 'check', unknown, rows: found.map((f, id) => ({ ...f, id, expires: addDays(today, FOOD[f.food].days) })) });
  };
  const photo = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setState({ step: 'photo', progress: 0 });
    try {
      const words = await readPhoto(file, (progress) => setState({ step: 'photo', progress }));
      setText(words);
      read(words);
    } catch {
      setState({ step: 'write', error: 'The photo could not be read. The first time it needs a connection. You can also paste the text.' });
    }
  };

  if (state.step === 'photo') return <p role="status" className="py-24 text-center text-sm text-soft">Reading the photo, {state.progress}%</p>;
  if (state.step === 'check') {
    const edit = (id, change) => setState({ ...state, rows: state.rows.map((r) => (r.id === id ? { ...r, ...change } : r)) });
    return (
      <>
        <Title note="Dates come from a usual shelf life. Change the ones the pack says otherwise.">{state.rows.length} {state.rows.length === 1 ? 'food' : 'foods'} found</Title>
        <ul className="mb-5 space-y-2.5">
          {state.rows.map((r) => (
            <li key={r.id}>
              <Card className="flex items-center gap-3">
                <span aria-hidden className="text-2xl">{FOOD[r.food].emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{FOOD[r.food].name}{r.price !== null && <span className="ml-2 font-normal text-soft">{euro(r.price)}</span>}</span>
                  <span className="block truncate text-xs text-soft">{r.line}</span>
                  {r.sure === 'close' && <span className="block text-xs font-semibold text-amber">Hard to read: is it right?</span>}
                  <input type="date" required aria-label={`Expiry of ${FOOD[r.food].name}`} value={r.expires} onChange={(e) => e.target.value && edit(r.id, { expires: e.target.value })} className="mt-1.5 min-h-10 rounded-lg border border-neutral-300 px-2 text-xs" />
                </span>
                <button type="button" aria-label={`Leave out ${FOOD[r.food].name}`} onClick={() => setState({ ...state, rows: state.rows.filter((o) => o !== r) })} className="p-2.5"><X size={18} /></button>
              </Card>
            </li>
          ))}
        </ul>
        {state.unknown.length > 0 && (
          <Section title="Lines left out">
            <ul className="text-xs text-soft">{state.unknown.map((line, i) => <li key={i} className="py-0.5">{line}</li>)}</ul>
          </Section>
        )}
        <div className="grid grid-cols-2 gap-2.5 pb-4">
          <Button quiet onClick={() => setState({ step: 'write' })}>Back to the text</Button>
          <Button disabled={state.rows.length === 0} onClick={() => { act('add', { items: state.rows }); go('pantry'); }}>Add to pantry</Button>
        </div>
      </>
    );
  }
  return (
    <>
      <Title note="A photo, or the text of an online order. English and Italian.">Read a receipt</Title>
      {state.error && <p role="alert" className="mb-4 rounded-xl bg-red/10 p-3 text-sm text-red">{state.error}</p>}
      <label className="mb-4 flex min-h-14 items-center justify-center gap-2 rounded-full bg-leaf font-bold text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-leaf">
        <Camera size={18} aria-hidden /> Take or choose a photo
        <input type="file" accept="image/*" onChange={photo} className="sr-only" />
      </label>
      <label className="mb-2 block text-sm font-bold" htmlFor="receipt">Or paste the text</label>
      <textarea id="receipt" rows={9} value={text} onChange={(e) => setText(e.target.value)} className="mb-3 w-full rounded-2xl border border-neutral-300 bg-white p-3 font-mono text-xs" />
      <div className="grid grid-cols-2 gap-2.5 pb-4">
        <Button quiet onClick={() => setText(EXAMPLE)}>Use an example</Button>
        <Button disabled={!text.trim()} onClick={() => read(text)}>Read it</Button>
      </div>
    </>
  );
}
