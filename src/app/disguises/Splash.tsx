import { useEffect, type CSSProperties } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { pick } from '../../shared/catalog';
import { SPLASH_MS } from '../config';
import { useStore } from '../store';
import { useDisguise } from './useDisguise';

export function Splash() {
  const { disguise, lang } = useStore();
  const { info, color } = useDisguise();
  const navigate = useNavigate();

  useEffect(() => {
    if (!disguise) return;
    const id = setTimeout(() => navigate('/', { replace: true }), SPLASH_MS);
    return () => clearTimeout(id);
  }, [disguise, navigate]);

  if (!disguise) return <Navigate to="/" replace />;

  return (
    <button
      type="button"
      className="splash"
      style={{ '--brand': color } as CSSProperties}
      onClick={() => navigate('/', { replace: true })}
    >
      <span className="splash-logo">{info.icon}</span>
      <strong className="splash-name">{info.tabTitle}</strong>
      <span className="splash-tagline">{pick(info.tagline, lang)}</span>
      <span className="splash-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </button>
  );
}
