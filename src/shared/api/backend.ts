import type { AccessMatrix, ContactPrefs, Lang, Passport, Priority, SectionId, Sections, StaffMember } from '../types';

export interface NewStory {
  language: Lang;
  priority: Priority;
  sections: Sections;
  access: AccessMatrix;
  contact: ContactPrefs;
}

export interface ShareKey {
  code: string;
  pin: string;
}

export interface Backend {
  mode: 'mock' | 'supabase';

  createStory(input: NewStory): Promise<ShareKey>;
  ownStory(code: string): Promise<Passport | undefined>;
  setAccess(code: string, access: AccessMatrix, contact: ContactPrefs): Promise<void>;
  answerRequest(code: string, requestId: string, allow: boolean): Promise<void>;
  closeStory(code: string): Promise<void>;

  currentStaff(): Promise<StaffMember | null>;
  signIn(email: string, password: string): Promise<string | null>;
  signOut(): Promise<void>;

  referrals(staff: StaffMember): Promise<Passport[]>;
  openWithPin(code: string, pin: string, staff: StaffMember, reason: string): Promise<string | null>;
  openReferral(code: string, staff: StaffMember, reason: string): Promise<boolean>;
  staffView(code: string, staff: StaffMember): Promise<Passport | undefined>;
  addNote(code: string, staff: StaffMember, text: string): Promise<void>;
  requestAccess(code: string, staff: StaffMember, section: SectionId, reason: string): Promise<void>;

  subscribe(onChange: () => void): () => void;
}

export const emptyAccess = (): AccessMatrix => ({ medical: [], counselling: [], shelter: [], legal: [], police: [] });
