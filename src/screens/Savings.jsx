import { useState } from 'react';
import { Button, Card, Section, Sheet, Title, euro, weekday } from '../components/ui.jsx';
import { addDays, totals } from '../lib/kitchen.js';

export default function Savings({ kitchen, go }) {
  const { history, today, act } = kitchen;
  const [asking, setAsking] = useState(false);
  const month = totals(history, addDays(today, -29));
  const days = Array.from({ length: 7 }, (_, n) => addDays(today, n - 6)).map((day) => ({
    day, euro: totals(history.filter((h) => h.day === day), day).used,
  }));
  const top = Math.max(...days.map((d) => d.euro), 0.01);
  return (
    <>
      <Title note="The last 30 days, from the prices on your receipts">Savings</Title>
      <div className="mb-4 rounded-2xl bg-leaf p-5 text-white">
        <p className="text-sm">Eaten in its last 2 days</p>
        <p className="text-4xl font-bold">{euro(month.rescued)}</p>
        <p className="mt-1 text-sm">of {euro(month.used)} of food used. {euro(month.wasted)} thrown away.</p>
      </div>
      <Section title="Food used, last 7 days">
        <Card>
          <ol className="flex h-32 items-end gap-2">
            {days.map((d) => (
              <li key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-[11px] text-soft">
                {d.euro > 0 && d.euro.toFixed(2)}
                <span aria-hidden className="w-full rounded-t-md bg-leaf" style={{ height: `${(d.euro / top) * 70}%`, minHeight: 3 }} />
                {weekday(d.day)}
              </li>
            ))}
          </ol>
        </Card>
      </Section>
      <Section title="Check the pantry">
        <Card className="text-sm">
          <p className="mb-3 text-soft">A food at a time: still there, or gone?</p>
          <Button quiet className="w-full" disabled={kitchen.pantry.length === 0} onClick={() => go('check')}>Start</Button>
        </Card>
      </Section>
      <Section title="Data">
        <Card className="space-y-2.5 text-sm">
          <p className="text-soft">Everything stays in this browser. There is no account.</p>
          <Button quiet className="w-full" onClick={() => setAsking('empty')}>Start with an empty pantry</Button>
          <Button quiet className="w-full" onClick={() => setAsking('sample')}>Load the sample kitchen</Button>
        </Card>
      </Section>
      {asking && (
        <Sheet title={asking === 'empty' ? 'Empty the pantry?' : 'Load the sample?'} onClose={() => setAsking(false)}>
          <p className="mb-5 text-sm text-soft">The pantry, the plan and the savings in this browser are deleted.</p>
          <Button className="w-full !bg-red" onClick={() => { act('reset', { sample: asking === 'sample' }); setAsking(false); }}>Delete and go on</Button>
        </Sheet>
      )}
    </>
  );
}
