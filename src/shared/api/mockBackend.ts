import { newCaseCode, newId, newPin } from '../lib/ids';
import { SECTION_IDS, type Passport } from '../types';
import type { Backend } from './backend';

const KEY = 'tio.mock-server.v1';
const listeners = new Set<() => void>();

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

function seed(): Passport[] {
  return [
    {
      code: 'M-9HTA',
      pin: '2731',
      createdAt: hoursAgo(14),
      language: 'en',
      priority: 'high',
      sample: true,
      sections: {
        what: 'Ex-partner shares my private photos in a Telegram group and asks for money to stop.',
        when: 'Since last month',
        injuries: '',
        children: '',
        safety: 'Safe at home',
        needs: 'Photos removed, legal advice',
        evidence: '12 screenshots, locked',
      },
      access: { medical: [], counselling: ['what', 'when', 'needs'], shelter: [], legal: ['what', 'when', 'needs', 'evidence'], police: [] },
      contact: { mode: 'none' },
      log: [],
      notes: [],
      requests: [],
      closed: false,
    },
    {
      code: 'M-2C7D',
      pin: '5180',
      createdAt: hoursAgo(30),
      language: 'am',
      priority: 'routine',
      sample: true,
      sections: {
        what: 'ባሌ ገንዘቤን ይቆጣጠራል፤ ከጓደኞቼ ጋር እንዳልገናኝ ይከለክለኛል። (He controls my money and stops me seeing friends.)',
        when: 'For two years',
        injuries: '',
        children: 'One child, 3 years old',
        safety: 'Safe right now',
        needs: 'A woman counsellor to talk to',
        evidence: '',
      },
      access: { medical: [], counselling: ['what', 'when', 'children', 'safety', 'needs'], shelter: [], legal: [], police: [] },
      contact: { mode: 'call', time: 'morning', cover: 'school' },
      log: [],
      notes: [],
      requests: [],
      closed: false,
    },
  ];
}

function read(): Passport[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Passport[];
  } catch {
  }
  const initial = seed();
  write(initial);
  return initial;
}

function write(list: Passport[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
  }
  listeners.forEach((fn) => fn());
}

function update(code: string, change: (p: Passport) => void) {
  const list = read();
  const p = list.find((x) => x.code === code);
  if (!p) return;
  change(p);
  write(list);
}

const find = (code: string) => read().find((p) => p.code === code.trim().toUpperCase());

function maskFor(p: Passport, service: Passport['log'][number]['service']): Passport {
  const visible = p.access[service];
  const sections = { ...p.sections };
  for (const id of SECTION_IDS) if (!visible.includes(id)) sections[id] = '';
  return { ...p, pin: undefined, sections, log: [], requests: p.requests.filter((r) => r.service === service) };
}

export const mockBackend: Backend = {
  mode: 'mock',

  async createStory(input) {
    const passport: Passport = {
      ...input,
      code: newCaseCode(),
      pin: newPin(),
      createdAt: new Date().toISOString(),
      log: [],
      notes: [],
      requests: [],
      closed: false,
    };
    write([passport, ...read()]);
    return { code: passport.code, pin: passport.pin! };
  },

  async ownStory(code) {
    return find(code);
  },

  async setAccess(code, access, contact) {
    update(code, (p) => {
      p.access = access;
      p.contact = contact;
    });
  },

  async answerRequest(code, requestId, allow) {
    update(code, (p) => {
      const r = p.requests.find((x) => x.id === requestId);
      if (!r) return;
      r.status = allow ? 'allowed' : 'denied';
      if (allow && !p.access[r.service].includes(r.section)) p.access[r.service].push(r.section);
    });
  },

  async closeStory(code) {
    update(code, (p) => {
      p.closed = true;
    });
  },

  async currentStaff() {
    return null;
  },

  async signIn() {
    return 'Sign-in is only used with Supabase.';
  },

  async signOut() {},

  async referrals(staff) {
    return read()
      .filter((p) => !p.closed && p.access[staff.service].length > 0)
      .map((p) => maskFor(p, staff.service));
  },

  async openWithPin(code, pin, staff, reason) {
    const p = find(code);
    if (!p || p.closed || p.pin !== pin.trim()) return null;
    await mockBackend.openReferral(p.code, staff, reason);
    return p.code;
  },

  async openReferral(code, staff, reason) {
    const p = find(code);
    if (!p || p.closed) return false;
    update(p.code, (x) => {
      x.log.unshift({
        at: new Date().toISOString(),
        staffName: staff.name,
        service: staff.service,
        place: staff.place,
        sections: x.access[staff.service],
        reason,
      });
    });
    return true;
  },

  async staffView(code, staff) {
    const p = find(code);
    return p ? maskFor(p, staff.service) : undefined;
  },

  async addNote(code, staff, text) {
    update(code, (p) => {
      p.notes.unshift({ at: new Date().toISOString(), staffName: staff.name, service: staff.service, text });
    });
  },

  async requestAccess(code, staff, section, reason) {
    update(code, (p) => {
      p.requests.unshift({
        id: newId(),
        at: new Date().toISOString(),
        staffName: staff.name,
        service: staff.service,
        section,
        reason,
        status: 'pending',
      });
    });
  },

  subscribe(onChange) {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) onChange();
    };
    listeners.add(onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener('storage', onStorage);
    };
  },
};
