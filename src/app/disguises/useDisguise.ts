import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { pick } from '../../shared/catalog';
import { useStore } from '../store';
import { disguiseInfo, sameSecret } from './registry';

export function useDisguise() {
  const { disguise, lang } = useStore();
  const info = disguiseInfo(disguise?.id ?? 'equb');
  return {
    info,
    color: disguise?.color ?? info.color,
    secret: disguise?.secret ?? info.defaultSecret,
    text: <K extends keyof typeof info.sos>(key: K) => pick(info.sos[key], lang),
  };
}

export function useUnlock() {
  const { disguise, unlock } = useStore();
  const navigate = useNavigate();
  return useCallback(
    (input: string) => {
      if (!disguise || !sameSecret(input, disguise.secret)) return false;
      unlock();
      navigate('/ehete', { replace: true });
      return true;
    },
    [disguise, unlock, navigate],
  );
}
