import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../shared/api';
import { serviceLabel } from '../../shared/catalog';
import { useSession, useStaff } from '../session';
import { REASONS } from '../staff';

export function OpenPassport() {
  const { markOpen } = useSession();
  const staff = useStaff();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [reason, setReason] = useState(REASONS[0]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onCode = (value: string) => {
    setError('');
    const parts = value.trim().split('|');
    if (parts[0] === 'TIO' && parts.length === 4) {
      if (Number(parts[3]) < Date.now()) {
        setError('This QR has expired. Ask her to show a new one.');
        setCode('');
        return;
      }
      setCode(parts[1]);
      setPin(parts[2]);
      return;
    }
    setCode(value.toUpperCase());
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const opened = await api.openWithPin(code, pin, staff, reason);
      if (!opened) {
        setError('Code or PIN is not right, or she stopped sharing.');
        return;
      }
      markOpen(opened);
      navigate(`/case/${opened}`);
    } catch {
      setError('Could not reach the server. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="narrow stack">
      <h1>Open a shared story</h1>
      <p className="muted">
        You are signed in as <strong>{staff.name}</strong> ({serviceLabel(staff.service, 'en')}, {staff.place}). You will
        see only what she shared with {serviceLabel(staff.service, 'en').toLowerCase()}.
      </p>

      <form className="card stack" onSubmit={submit}>
        <label className="field">
          <span>Code (or paste the QR text)</span>
          <input className="input mono" value={code} placeholder="M-9HTA" onChange={(e) => onCode(e.target.value)} autoFocus />
        </label>
        <label className="field">
          <span>PIN</span>
          <input
            className="input mono"
            value={pin}
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          />
        </label>
        <label className="field">
          <span>Reason (she will see this)</span>
          <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
            {REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn portal-btn" disabled={busy || !code || pin.length !== 4}>
          Open her story (logged)
        </button>
      </form>

      <p className="muted small">
        Sample stories for the demo: <code>M-9HTA</code> PIN <code>2731</code> · <code>M-2C7D</code> PIN{' '}
        <code>5180</code>
      </p>
    </div>
  );
}
