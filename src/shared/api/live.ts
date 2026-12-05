import { useEffect, useState } from 'react';
import type { Passport, StaffMember } from '../types';
import { api } from './index';

export interface Live<T> {
  data: T;
  loading: boolean;
}

function useLive<T>(load: () => Promise<T>, initial: T, key: string): Live<T> {
  const [state, setState] = useState<Live<T>>({ data: initial, loading: true });

  useEffect(() => {
    let alive = true;
    const run = () =>
      load()
        .then((data) => alive && setState({ data, loading: false }))
        .catch(() => alive && setState((s) => ({ ...s, loading: false })));
    setState({ data: initial, loading: true });
    void run();
    const stop = api.subscribe(() => void run());
    return () => {
      alive = false;
      stop();
    };
  }, [key]);

  return state;
}

export function useOwnStory(code: string | null | undefined): Live<Passport | undefined> {
  return useLive(() => (code ? api.ownStory(code) : Promise.resolve(undefined)), undefined, `own:${code ?? ''}`);
}

export function useStaffStory(code: string, staff: StaffMember | null): Live<Passport | undefined> {
  return useLive(() => (staff ? api.staffView(code, staff) : Promise.resolve(undefined)), undefined, `staff:${code}:${staff?.id ?? ''}`);
}

export function useReferrals(staff: StaffMember | null): Live<Passport[]> {
  return useLive(() => (staff ? api.referrals(staff) : Promise.resolve([])), [], `refs:${staff?.id ?? ''}`);
}
