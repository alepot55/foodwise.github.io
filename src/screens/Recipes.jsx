import { Plus } from 'lucide-react';
import { useState } from 'react';
import FoodPicker from '../components/FoodPicker.jsx';
import RecipeSheet, { RecipeRow } from '../components/RecipeSheet.jsx';
import { Button, Chip, Chips, Empty, Field, INPUT, Sheet, Title } from '../components/ui.jsx';
import { foodOf } from '../lib/foods.js';
import { nameOf, t } from '../lib/i18n.js';
import { plain, rank } from '../lib/kitchen.js';
import { useKitchen } from '../lib/store.js';

export default function Recipes() {
  const { pantry, recipes, today, act } = useKitchen();
  const [open, setOpen] = useState(null);
  const [text, setText] = useState('');
  const [only, setOnly] = useState('all');
  const shown = rank(pantry, today).filter(({ recipe, missing }) =>
    (only !== 'ready' || missing.length === 0) && (only !== 'mine' || recipes.includes(recipe)) && (only !== 'quick' || recipe.minutes <= 20)
    && plain([recipe, ...recipe.needs.map(foodOf)].map(nameOf).join(' ')).includes(plain(text)));
  return (
    <>
      <Title
        note={t('First the ones that use what is about to expire', 'Prima quelle che usano ciò che sta per scadere')}
        action={<Button look="icon" aria-label={t('Write a recipe', 'Scrivi una ricetta')} onClick={() => setOpen('new')}><Plus size={20} /></Button>}
      >
        {t('Recipes', 'Ricette')}
      </Title>
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label={t('Search by name or food', 'Cerca per nome o alimento')} placeholder={t('Search by name or food', 'Cerca per nome o alimento')} className={`${INPUT} mb-3`} />
      <Chips label={t('Show', 'Mostra')}>
        {[['all', t('All', 'Tutte')], ['ready', t('Nothing to buy', 'Niente da comprare')], ['quick', t('Up to 20 min', 'Fino a 20 min')], ['mine', t('Mine', 'Le mie')]].map(([key, name]) => (
          <Chip key={key} on={only === key} onClick={() => setOnly(key)}>{name}</Chip>
        ))}
      </Chips>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {shown.map((s) => <li key={s.recipe.key}><RecipeRow idea={s} onOpen={setOpen} /></li>)}
      </ul>
      {shown.length === 0 && (
        <Empty emoji="📖" title={t('No recipe here', 'Nessuna ricetta qui')}>
          {t('You can write your own: it joins the suggestions and the plan of the week.', 'Puoi scrivere la tua: entra nei consigli e nel piano della settimana.')}
          <Button className="mt-4" onClick={() => setOpen('new')}>{t('Write a recipe', 'Scrivi una ricetta')}</Button>
        </Empty>
      )}
      {open === 'new' && <NewRecipe onClose={() => setOpen(null)} onSave={(recipe) => { act('recipe', { recipe }, t(`${recipe.name}: saved`, `${recipe.name}: salvata`)); setOpen(null); }} />}
      {open && open !== 'new' && <RecipeSheet recipe={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function NewRecipe({ onClose, onSave }) {
  const [needs, setNeeds] = useState([]);
  const toggle = (key) => setNeeds(needs.includes(key) ? needs.filter((k) => k !== key) : [...needs, key]);
  const save = (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    onSave({
      key: `own-${crypto.randomUUID()}`, name: form.get('name').trim(), emoji: '🍽️', minutes: Number(form.get('minutes')), needs,
      steps: form.get('steps').split('\n').map((s) => s.trim()).filter(Boolean),
    });
  };
  return (
    <Sheet title={t('Your recipe', 'La tua ricetta')} onClose={onClose}>
      <form onSubmit={save}>
        <Field label={t('Name', 'Nome')}><input name="name" required maxLength={60} pattern=".*\S.*" className={INPUT} /></Field>
        <Field label={t('Minutes', 'Minuti')}><input name="minutes" type="number" inputMode="numeric" min={1} max={600} defaultValue={30} required className={INPUT} /></Field>
        <p className="mb-2 text-sm font-semibold">{t('Foods it takes', 'Alimenti che usa')}</p>
        <FoodPicker chosen={needs} onPick={toggle} />
        <Field label={t('Steps, one a line', 'Passaggi, uno per riga')}><textarea name="steps" rows={4} className={`${INPUT} py-2`} /></Field>
        <Button type="submit" className="w-full" disabled={needs.length === 0}>{t('Save', 'Salva')}</Button>
      </form>
    </Sheet>
  );
}
