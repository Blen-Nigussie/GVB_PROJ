import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';

export function useQuickExit() {
  const { lock } = useStore();
  const navigate = useNavigate();
  return useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    lock();
    navigate('/start', { replace: true });
  }, [lock, navigate]);
}

export function QuickExitWatcher() {
  const { unlocked } = useStore();
  const exit = useQuickExit();

  useEffect(() => {
    if (!unlocked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exit();
    };
    const onHide = () => {
      if (document.visibilityState === 'hidden') exit();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [unlocked, exit]);

  return null;
}
