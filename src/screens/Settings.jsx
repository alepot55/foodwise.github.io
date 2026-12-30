import { Download, Smartphone, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, Card, Chip, Section, Sheet, Title, go } from '../components/ui.jsx';
import { t } from '../lib/i18n.js';
import { EMPTY, revive, sample, useKitchen } from '../lib/store.js';

// The browser offers to install the app once, early: the offer is kept until someone asks for it.
let offer = null;
const heard = new Set();
addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); offer = event; heard.forEach((tell) => tell(event)); });

export default function Settings() {
  const { settings, set, state, today, act } = useKitchen();
  const [install, setInstall] = useState(offer);
  const [next, setNext] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { heard.add(setInstall); return () => heard.delete(setInstall); }, []);

  const save = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
    link.download = `foodwise-${today}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  const open = async (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    try {
      const read = JSON.parse(await file.text());
      revive({ ...read, foods: read.foods ?? [] });
      revive(state); // Only looked at: the names stay those of the kitchen in use until the person says yes.
      setError('');
      setNext({ state: read, title: t('Open this copy?', 'Aprire questa copia?') });
    } catch {
      setError(t('This is not a copy made by Foodwise.', 'Questa non è una copia fatta da Foodwise.'));
    }
  };
  const Choice = ({ name, options }) => (
    <div className="flex flex-wrap gap-2" role="group" aria-label={name}>
      {options.map(([field, value, text]) => <Chip key={value} on={settings[field] === value} onClick={() => set({ [field]: value })}>{text}</Chip>)}
    </div>
  );
  return (
    <div className="max-w-2xl">
      <Title>{t('Settings', 'Impostazioni')}</Title>
      <Section title={t('Language', 'Lingua')}>{Choice({ name: t('Language', 'Lingua'), options: [['lang', 'en', 'English'], ['lang', 'it', 'Italiano']] })}</Section>
      <Section title={t('Colours', 'Colori')}>{Choice({ name: t('Colours', 'Colori'), options: [['theme', 'auto', t('As the device', 'Come il dispositivo')], ['theme', 'light', t('Light', 'Chiari')], ['theme', 'dark', t('Dark', 'Scuri')]] })}</Section>
      <Section title={t('On your phone', 'Sul telefono')}>
        <Card className="text-sm">
          {install
            ? <Button onClick={async () => { await install.prompt(); offer = null; setInstall(null); }}><Smartphone size={16} aria-hidden /> {t('Install Foodwise', 'Installa Foodwise')}</Button>
            : <p className="text-soft">{t('Open the menu of the browser and choose “Add to home screen”. It then opens like any app, without a connection too.', 'Apri il menu del browser e scegli “Aggiungi a schermata Home”. Poi si apre come le altre app, anche senza connessione.')}</p>}
        </Card>
      </Section>
      <Section title={t('Your data', 'I tuoi dati')}>
        <Card className="text-sm">
          <p className="mb-3 text-soft">{t('Everything stays in this browser: clearing its data deletes the kitchen. A copy in a file keeps it safe, and moves it to another device.', 'Tutto resta in questo browser: cancellarne i dati cancella la cucina. Una copia in un file la mette al sicuro e la porta su un altro dispositivo.')}</p>
          <div className="flex flex-wrap gap-2.5">
            <Button look="quiet" onClick={save}><Download size={16} aria-hidden /> {t('Save a copy', 'Salva una copia')}</Button>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-mint px-5 font-bold text-leaf focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-leaf">
              <Upload size={16} aria-hidden /> {t('Open a copy', 'Apri una copia')}<input type="file" accept="application/json,.json" onChange={open} className="sr-only" />
            </label>
          </div>
          {error && <p role="alert" className="mt-3 font-semibold text-red">{error}</p>}
        </Card>
      </Section>
      <Section title={t('Start again', 'Ricomincia')}>
        <div className="flex flex-wrap gap-2.5">
          <Button look="danger" onClick={() => setNext({ state: { ...EMPTY, started: true }, title: t('Empty the kitchen?', 'Svuotare la cucina?') })}>{t('Empty everything', 'Svuota tutto')}</Button>
          <Button look="quiet" onClick={() => setNext({ state: sample(today), title: t('Load the example?', 'Caricare l’esempio?') })}>{t('Load the example kitchen', 'Carica la cucina di esempio')}</Button>
        </div>
      </Section>
      <Button look="link" onClick={() => go('home')}>{t('How Foodwise works', 'Come funziona Foodwise')}</Button>
      {next && (
        <Sheet title={next.title} onClose={() => setNext(null)}>
          <p className="mb-5 text-sm text-soft">{t('It takes the place of the pantry, the plan and the savings that are here now.', 'Prende il posto di dispensa, piano e risparmi che ci sono adesso.')}</p>
          <Button look="danger" className="w-full" onClick={() => { act('load', { state: next.state }, t('Done', 'Fatto')); setNext(null); go('today'); }}>{t('Go on', 'Continua')}</Button>
        </Sheet>
      )}
    </div>
  );
}
