import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../shared/api';
import type { StaffMember } from '../shared/types';
import { STAFF } from './staff';

interface Session {
  mode: 'mock' | 'supabase';
  staff: StaffMember | null;
  ready: boolean;
  switchStaff: (id: string) => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  isOpen: (code: string) => boolean;
  markOpen: (code: string) => void;
}

const Ctx = createContext<Session | null>(null);
const KEY = 'tio.portal.staff';

export function SessionProvider({ children }: { children: ReactNode }) {
  const mock = api.mode === 'mock';
  const [mockId, setMockId] = useState(() => sessionStorage.getItem(KEY) ?? STAFF[0].id);
  const [realStaff, setRealStaff] = useState<StaffMember | null>(null);
  const [ready, setReady] = useState(mock);
  const [opened, setOpened] = useState<string[]>([]);

  const loadStaff = useCallback(async () => {
    setRealStaff(await api.currentStaff());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!mock) void loadStaff();
  }, [mock, loadStaff]);

  const staff = mock ? (STAFF.find((s) => s.id === mockId) ?? STAFF[0]) : realStaff;

  const value = useMemo<Session>(
    () => ({
      mode: api.mode,
      staff,
      ready,
      switchStaff: (id) => {
        sessionStorage.setItem(KEY, id);
        setMockId(id);
        setOpened([]);
      },
      signIn: async (email, password) => {
        const error = await api.signIn(email, password);
        if (error) return error;
        const me = await api.currentStaff();
        if (!me) {
          await api.signOut();
          return 'This account is not registered as staff.';
        }
        setRealStaff(me);
        setOpened([]);
        return null;
      },
      signOut: async () => {
        await api.signOut();
        setRealStaff(null);
        setOpened([]);
      },
      isOpen: (code) => opened.includes(code),
      markOpen: (code) => setOpened((o) => (o.includes(code) ? o : [...o, code])),
    }),
    [staff, ready, opened],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): Session {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSession must be used inside <SessionProvider>');
  return s;
}

export function useStaff(): StaffMember {
  const { staff } = useSession();
  if (!staff) throw new Error('No staff member signed in');
  return staff;
}
