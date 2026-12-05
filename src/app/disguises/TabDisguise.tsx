import { useEffect } from 'react';
import { useStore } from '../store';
import { disguiseInfo } from './registry';

export function TabDisguise() {
  const { disguise } = useStore();

  useEffect(() => {
    const info = disguise ? disguiseInfo(disguise.id) : null;
    document.title = info?.tabTitle ?? 'My app';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', disguise?.color ?? info?.color ?? '#444444');
  }, [disguise]);

  return null;
}
