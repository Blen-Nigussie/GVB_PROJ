import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { detect, isDisclosure, maxPriority, replyFor, type Triage } from '../shared/ai/triage';
import type { ShareKey } from '../shared/api';
import type { AccessMatrix, ContactPrefs, Lang, Priority, Sections } from '../shared/types';
import { LOCAL_KEY } from './config';
import type { DisguiseChoice } from './disguises/registry';
import { DICTS, type Dict } from './i18n';

export type ChatItem =
  | { id: number; kind: 'her'; text: string }
  | { id: number; kind: 'ehete'; text: string; matched?: string[] }
  | { id: number; kind: 'once' }
  | { id: number; kind: 'saved' };

export interface Note {
  at: string;
  text: string;
}

export interface Member {
  id: string;
  name: string;
  paid: number;
}

interface Kept {
  disguise: DisguiseChoice | null;
  lang: Lang;
  notes: Note[];
  sharedStory: ShareKey | null;
  fund: { saved: number; goal: number; weekly: number; ready: number[] };
}

const DEFAULT_KEPT: Kept = {
  disguise: null,
  lang: 'am',
  notes: [],
  sharedStory: null,
  fund: { saved: 8200, goal: 15000, weekly: 700, ready: [] },
};

const SHARE = 1000;

const MEMBERS: Member[] = [
  { id: 'm1', name: 'Almaz T.', paid: SHARE },
  { id: 'm2', name: 'Bethlehem K.', paid: SHARE },
  { id: 'm3', name: 'Chaltu D.', paid: 0 },
  { id: 'm4', name: 'Hirut A.', paid: SHARE },
  { id: 'm5', name: 'Meron G.', paid: 0 },
  { id: 'm6', name: 'Selamawit B.', paid: SHARE },
  { id: 'm7', name: 'Tsehay M.', paid: 0 },
];

function loadKept(): Kept {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return { ...DEFAULT_KEPT, ...(JSON.parse(raw) as Partial<Kept>) };
  } catch {
  }
  return DEFAULT_KEPT;
}

interface Store {
  disguise: DisguiseChoice | null;
  setDisguise: (d: DisguiseChoice | null) => void;

  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;

  members: Member[];
  share: number;
  pay: (memberId: string, amount: number) => void;

  unlocked: boolean;
  unlock: () => void;
  lock: () => void;

  chat: ChatItem[];
  send: (text: string) => void;
  herWords: string[];
  triages: Triage[];
  priority: Priority;

  notes: Note[];
  saveNote: (text: string) => void;

  story: Sections | null;
  setStory: (s: Sections) => void;
  access: AccessMatrix | null;
  setAccess: (a: AccessMatrix) => void;
  contact: ContactPrefs;
  setContact: (c: ContactPrefs) => void;

  sharedStory: ShareKey | null;
  setSharedStory: (key: ShareKey | null) => void;

  fund: Kept['fund'];
  addSaving: (birr: number) => void;
  toggleReady: (index: number) => void;
}

const Ctx = createContext<Store | null>(null);

let nextId = 1;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [kept, setKept] = useState<Kept>(loadKept);
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(kept));
    } catch {
    }
  }, [kept]);

  const [members, setMembers] = useState(MEMBERS);
  const [unlocked, setUnlocked] = useState(false);
  const [chat, setChat] = useState<ChatItem[]>([]);
  const [herWords, setHerWords] = useState<string[]>([]);
  const [triages, setTriages] = useState<Triage[]>([]);
  const [priority, setPriority] = useState<Priority>('routine');
  const [story, setStory] = useState<Sections | null>(null);
  const [access, setAccess] = useState<AccessMatrix | null>(null);
  const [contact, setContact] = useState<ContactPrefs>({ mode: 'none' });

  const lang = kept.lang;

  const lock = useCallback(() => {
    setUnlocked(false);
    setChat([]);
    setHerWords([]);
    setTriages([]);
    setPriority('routine');
    setStory(null);
    setAccess(null);
    setContact({ mode: 'none' });
  }, []);

  const send = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const tri = detect(clean);
      setHerWords((w) => [...w, clean]);
      setTriages((ts) => [...ts, tri]);
      setPriority((p) => maxPriority(p, tri.urgency));
      setChat((c) => {
        const items: ChatItem[] = [
          ...c,
          { id: nextId++, kind: 'her', text: clean },
          { id: nextId++, kind: 'ehete', text: replyFor(tri, lang), matched: tri.matched },
        ];
        const offered = c.some((x) => x.kind === 'once');
        if (isDisclosure(tri) && !offered && !kept.sharedStory) items.push({ id: nextId++, kind: 'once' });
        return items;
      });
    },
    [lang, kept.sharedStory],
  );

  const value = useMemo<Store>(
    () => ({
      disguise: kept.disguise,
      setDisguise: (d) => setKept((k) => ({ ...k, disguise: d })),

      lang,
      t: DICTS[lang],
      setLang: (l) => setKept((k) => ({ ...k, lang: l })),

      members,
      share: SHARE,
      pay: (id, amount) =>
        setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, paid: Math.min(SHARE, m.paid + amount) } : m))),

      unlocked,
      unlock: () => setUnlocked(true),
      lock,

      chat,
      send,
      herWords,
      triages,
      priority,

      notes: kept.notes,
      saveNote: (text) => {
        setKept((k) => ({ ...k, notes: [{ at: new Date().toISOString(), text }, ...k.notes] }));
        setChat((c) => [...c, { id: nextId++, kind: 'saved' }]);
      },

      story,
      setStory,
      access,
      setAccess,
      contact,
      setContact,

      sharedStory: kept.sharedStory,
      setSharedStory: (key) => setKept((k) => ({ ...k, sharedStory: key })),

      fund: kept.fund,
      addSaving: (n) => setKept((k) => ({ ...k, fund: { ...k.fund, saved: k.fund.saved + n } })),
      toggleReady: (i) =>
        setKept((k) => ({
          ...k,
          fund: {
            ...k.fund,
            ready: k.fund.ready.includes(i) ? k.fund.ready.filter((x) => x !== i) : [...k.fund.ready, i],
          },
        })),
    }),
    [lang, members, unlocked, lock, chat, send, herWords, triages, priority, kept, story, access, contact],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
}
