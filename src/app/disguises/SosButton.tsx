import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { useDisguise } from './useDisguise';

export function SosButton({ icon = '🔔' }: { icon?: string }) {
  const { t } = useStore();
  const { text } = useDisguise();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <button type="button" className="btn ghost" onClick={() => setConfirming(true)}>
        {icon} {text('action')}
      </button>
      {confirming && (
        <div className="sheet-backdrop" onClick={() => setConfirming(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <p>{text('confirm')}</p>
            <div className="row">
              <button type="button" className="btn ghost grow" onClick={() => setConfirming(false)}>
                {t.cancel}
              </button>
              <button type="button" className="btn dg-btn grow" onClick={() => navigate('/done')}>
                {t.send}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
