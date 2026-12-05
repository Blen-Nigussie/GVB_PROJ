import type { CSSProperties, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { LangToggle } from '../components/LangToggle';
import { useStore } from '../store';
import { useDisguise } from './useDisguise';

interface Props {
  title: string;
  subtitle?: string;
  backTo?: string;
  children: ReactNode;
}

export function DisguiseFrame({ title, subtitle, backTo, children }: Props) {
  const { color } = useDisguise();
  const { t } = useStore();
  const navigate = useNavigate();

  return (
    <div className="dg" style={{ '--brand': color } as CSSProperties}>
      <header className="dg-header">
        {backTo && (
          <button type="button" className="icon-btn" aria-label={t.back} onClick={() => navigate(backTo)}>
            ←
          </button>
        )}
        <div className="grow">
          <strong>{title}</strong>
          {subtitle && <span>{subtitle}</span>}
        </div>
        {!backTo && <LangToggle />}
      </header>
      <main className="dg-main">{children}</main>
    </div>
  );
}
