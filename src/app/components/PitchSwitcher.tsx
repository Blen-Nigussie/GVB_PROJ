import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pick } from '../../shared/catalog';
import { DISGUISES } from '../disguises/registry';
import { useStore } from '../store';

const enabled = import.meta.env.DEV || new URLSearchParams(window.location.search).has('pitch');

export function PitchSwitcher() {
  const { lang, disguise, setDisguise, lock } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!enabled) return null;

  const go = (choice: Parameters<typeof setDisguise>[0]) => {
    lock();
    setDisguise(choice);
    setOpen(false);
    navigate('/start', { replace: true });
  };

  return (
    <div className="pitch-switcher">
      {open && (
        <div className="pitch-menu">
          {DISGUISES.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={disguise?.id === d.id}
              onClick={() => go({ id: d.id, secret: d.defaultSecret })}
            >
              {d.icon} {pick(d.name, lang)} <small>{d.defaultSecret}</small>
            </button>
          ))}
          <button type="button" onClick={() => go(null)}>
            ↺ First-run setup
          </button>
        </div>
      )}
      <button type="button" className="pitch-toggle" onClick={() => setOpen((o) => !o)}>
        PITCH
      </button>
    </div>
  );
}
