import { useState } from 'react';
import { useStore } from '../../store';
import { DisguiseFrame } from '../DisguiseFrame';
import { Keypad } from '../Keypad';
import { SosButton } from '../SosButton';
import { useUnlock } from '../useDisguise';

const BIRR_PER: Record<string, number> = {
  ETB: 1,
  USD: 132,
  EUR: 143,
  GBP: 168,
  SAR: 35,
  AED: 36,
};

const CODES = Object.keys(BIRR_PER);

const TXT = {
  en: { title: 'Currency converter', from: 'From', to: 'To', convert: 'Convert', recent: 'Recent', sample: 'Sample rates for the demo' },
  am: { title: 'የምንዛሪ መቀየሪያ', from: 'ከ', to: 'ወደ', convert: 'ቀይር', recent: 'የቅርብ ጊዜ', sample: 'ለማሳያ የተዘጋጁ ምንዛሪዎች' },
};

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function CurrencyHome() {
  const { lang } = useStore();
  const x = TXT[lang];
  const tryUnlock = useUnlock();
  const [amount, setAmount] = useState('');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('ETB');
  const [history, setHistory] = useState<string[]>([]);

  const result = (Number(amount) * BIRR_PER[from]) / BIRR_PER[to];

  const convert = () => {
    if (tryUnlock(amount)) return;
    if (!Number(amount)) return;
    setHistory((h) => [`${fmt(Number(amount))} ${from} = ${fmt(result)} ${to}`, ...h].slice(0, 4));
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <DisguiseFrame title={x.title}>
      <section className="card stack">
        <div className="row">
          <label className="field grow">
            <span>{x.from}</span>
            <select className="input" value={from} onChange={(e) => setFrom(e.target.value)}>
              {CODES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <button type="button" className="btn ghost swap" onClick={swap} aria-label="Swap">
            ⇄
          </button>
          <label className="field grow">
            <span>{x.to}</span>
            <select className="input" value={to} onChange={(e) => setTo(e.target.value)}>
              {CODES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <output className="amount-display">
          {amount || '0'} <small>{from}</small>
        </output>
        <div className="big-number right">
          {fmt(result || 0)} <small>{to}</small>
        </div>
      </section>

      <Keypad value={amount} onChange={setAmount} decimal />

      <button type="button" className="btn dg-btn block" disabled={!amount} onClick={convert}>
        {x.convert}
      </button>

      {history.length > 0 && (
        <section className="card">
          <h3 className="list-title">{x.recent}</h3>
          <ul className="log">
            {history.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="spread">
        <span className="muted small">{x.sample}</span>
        <SosButton icon="🔔" />
      </div>
    </DisguiseFrame>
  );
}
