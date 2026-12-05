import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { newCaseCode, newPin } from '../lib/ids';
import { SECTION_IDS, type AccessLogEntry, type AccessRequest, type Passport, type SectionId, type ServiceId, type ServiceNote } from '../types';
import { emptyAccess, type Backend } from './backend';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

function sb(): SupabaseClient {
  if (!client) {
    const storageKey = window.location.pathname.includes('portal') ? 'portal.session' : 'app.session';
    client = createClient(url!, anonKey!, { auth: { storageKey, persistSession: true } });
  }
  return client;
}

interface StoryRow {
  id: string;
  code: string;
  language: Passport['language'];
  priority: Passport['priority'];
  contact: Passport['contact'];
  closed: boolean;
  sample: boolean;
  created_at: string;
}

interface GrantRow {
  service: ServiceId;
  section: SectionId;
}

interface SectionRow {
  section: SectionId;
  body: string;
}

interface LogRow {
  at: string;
  staff_name: string;
  service: ServiceId;
  place: string;
  sections: SectionId[];
  reason: string;
}

interface NoteRow {
  at: string;
  staff_name: string;
  service: ServiceId;
  body: string;
}

interface RequestRow {
  id: string;
  at: string;
  staff_name: string;
  service: ServiceId;
  section: SectionId;
  reason: string;
  status: AccessRequest['status'];
}

function toPassport(
  s: StoryRow,
  grants: GrantRow[] = [],
  sections: SectionRow[] = [],
  log: LogRow[] = [],
  notes: NoteRow[] = [],
  requests: RequestRow[] = [],
): Passport {
  const access = emptyAccess();
  for (const g of grants) access[g.service].push(g.section);
  const text = Object.fromEntries(SECTION_IDS.map((id) => [id, sections.find((x) => x.section === id)?.body ?? ''])) as Passport['sections'];
  return {
    code: s.code,
    createdAt: s.created_at,
    language: s.language,
    priority: s.priority,
    sample: s.sample,
    contact: s.contact,
    closed: s.closed,
    sections: text,
    access,
    log: log.map(
      (l): AccessLogEntry => ({ at: l.at, staffName: l.staff_name, service: l.service, place: l.place, sections: l.sections, reason: l.reason }),
    ),
    notes: notes.map((n): ServiceNote => ({ at: n.at, staffName: n.staff_name, service: n.service, text: n.body })),
    requests: requests.map(
      (r): AccessRequest => ({ id: r.id, at: r.at, staffName: r.staff_name, service: r.service, section: r.section, reason: r.reason, status: r.status }),
    ),
  };
}

async function loadStory(code: string): Promise<Passport | undefined> {
  const { data: story } = await sb().from('stories').select('*').eq('code', code.trim().toUpperCase()).maybeSingle<StoryRow>();
  if (!story) return undefined;
  const byStory = <T>(table: string, columns: string, ordered = false) => {
    const q = sb().from(table).select(columns).eq('story_id', story.id);
    return (ordered ? q.order('at', { ascending: false }) : q).returns<T[]>();
  };
  const [grants, sections, log, notes, requests] = await Promise.all([
    byStory<GrantRow>('grants', 'service, section'),
    byStory<SectionRow>('story_sections', 'section, body'),
    byStory<LogRow>('access_log', 'at, staff_name, service, place, sections, reason', true),
    byStory<NoteRow>('notes', 'at, staff_name, service, body', true),
    byStory<RequestRow>('access_requests', 'id, at, staff_name, service, section, reason, status', true),
  ]);
  return toPassport(story, grants.data ?? [], sections.data ?? [], log.data ?? [], notes.data ?? [], requests.data ?? []);
}

async function ensureAnonymousSession() {
  const { data } = await sb().auth.getSession();
  if (data.session) return;
  const { error } = await sb().auth.signInAnonymously();
  if (error) throw error;
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await sb().rpc(fn, args);
  if (error) throw error;
  return data as T;
}

export const supabaseBackend: Backend = {
  mode: 'supabase',

  async createStory(input) {
    await ensureAnonymousSession();
    for (let attempt = 0; attempt < 3; attempt++) {
      const key = { code: newCaseCode(), pin: newPin() };
      try {
        await rpc('create_story', {
          p_code: key.code,
          p_pin: key.pin,
          p_language: input.language,
          p_priority: input.priority,
          p_contact: input.contact,
          p_sections: input.sections,
          p_access: input.access,
        });
        return key;
      } catch (e) {
        if ((e as { code?: string }).code !== '23505') throw e;
      }
    }
    throw new Error('Could not create a unique code');
  },

  ownStory: loadStory,

  async setAccess(code, access, contact) {
    await rpc('set_access', { p_code: code, p_access: access, p_contact: contact });
  },

  async answerRequest(_code, requestId, allow) {
    await rpc('answer_request', { p_request: requestId, p_allow: allow });
  },

  async closeStory(code) {
    await rpc('close_story', { p_code: code });
  },

  async currentStaff() {
    const { data } = await sb().auth.getUser();
    if (!data.user) return null;
    const { data: row } = await sb()
      .from('staff')
      .select('user_id, name, service, place')
      .eq('user_id', data.user.id)
      .maybeSingle<{ user_id: string; name: string; service: ServiceId; place: string }>();
    return row ? { id: row.user_id, name: row.name, service: row.service, place: row.place } : null;
  },

  async signIn(email, password) {
    const { error } = await sb().auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  },

  async signOut() {
    await sb().auth.signOut();
  },

  async referrals() {
    const { data } = await sb()
      .from('stories')
      .select('*, grants(service, section)')
      .eq('closed', false)
      .returns<(StoryRow & { grants: GrantRow[] })[]>();
    return (data ?? []).map((s) => toPassport(s, s.grants));
  },

  async openWithPin(code, pin, _staff, reason) {
    return rpc<string | null>('open_story', { p_code: code, p_pin: pin, p_reason: reason });
  },

  async openReferral(code, _staff, reason) {
    return rpc<boolean>('open_referral', { p_code: code, p_reason: reason });
  },

  staffView: (code) => loadStory(code),

  async addNote(code, _staff, text) {
    await rpc('add_note', { p_code: code, p_body: text });
  },

  async requestAccess(code, _staff, section, reason) {
    await rpc('request_access', { p_code: code, p_section: section, p_reason: reason });
  },

  subscribe(onChange) {
    const channel = sb().channel(`changes-${Math.random().toString(36).slice(2)}`);
    for (const table of ['stories', 'grants', 'access_log', 'access_requests', 'notes']) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => onChange());
    }
    channel.subscribe();
    return () => {
      void sb().removeChannel(channel);
    };
  },
};
