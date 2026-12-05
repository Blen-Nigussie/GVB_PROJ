import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import { DisguiseFrame } from '../DisguiseFrame';
import { Keypad } from '../Keypad';
import { useUnlock } from '../useDisguise';

export function AddPayment() {
  const { t, members, share, pay } = useStore();
  const navigate = useNavigate();
  const tryUnlock = useUnlock();
  const due = members.filter((m) => m.paid < share);
  const [memberId, setMemberId] = useState(due[0]?.id ?? members[0].id);
  const [amount, setAmount] = useState('');
  const [saved, setSaved] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (tryUnlock(amount)) return;
    const n = Number(amount);
    if (!n) return;
    pay(memberId, n);
    setSaved(true);
    setTimeout(() => navigate('/'), 900);
  };

  return (
    <DisguiseFrame title={t.addPayment} backTo="/">
      <form className="stack" onSubmit={submit}>
        <label className="field">
          <span>{t.member}</span>
          <select className="input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <div className="field">
          <span>{t.amount}</span>
          <output className="amount-display">{amount || '0'}</output>
        </div>

        <Keypad value={amount} onChange={setAmount} max={6} />

        <button type="submit" className="btn dg-btn block" disabled={!amount}>
          {saved ? `✓ ${t.paymentSaved}` : t.save}
        </button>
      </form>
    </DisguiseFrame>
  );
}
