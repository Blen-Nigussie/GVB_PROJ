import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { LangToggle } from './LangToggle';
import { useQuickExit } from './QuickExit';

interface Props {
  title?: string;
  backTo?: string;
  children?: ReactNode;
}

export function EheteHeader({ title, backTo }: Props) {
  const { t } = useStore();
  const navigate = useNavigate();
  const exit = useQuickExit();

  return (
    <header className="eh-header">
      {backTo ? (
        <button type="button" className="icon-btn" aria-label={t.back} onClick={() => navigate(backTo)}>
          ←
        </button>
      ) : (
        <span className="eh-logo" aria-hidden="true">
          እ
        </span>
      )}
      <div className="eh-title">
        <strong>{title ?? t.ehete}</strong>
        {!title && <span>{t.eheteTag}</span>}
      </div>
      <LangToggle tone="dark" />
      <button type="button" className="exit-btn" onClick={exit} title="Esc">
        {t.exit}
      </button>
    </header>
  );
}
