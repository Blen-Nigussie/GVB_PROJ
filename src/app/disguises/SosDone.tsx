import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { useDisguise } from './useDisguise';

export function SosDone() {
  const { t } = useStore();
  const { color, text } = useDisguise();

  return (
    <div className="dg" style={{ '--brand': color } as CSSProperties}>
      <main className="dg-main center">
        <div className="big-check">✓</div>
        <h2>{text('done')}</h2>
        <p className="muted">{text('body')}</p>
        <Link to="/" className="btn dg-btn">
          {t.ok}
        </Link>
        <p className="demo-note">{t.sosDemoNote}</p>
      </main>
    </div>
  );
}
