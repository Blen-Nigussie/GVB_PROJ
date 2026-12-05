export type Lang = 'en' | 'am';

export type ServiceId = 'medical' | 'counselling' | 'shelter' | 'legal' | 'police';
export type SectionId = 'what' | 'when' | 'injuries' | 'children' | 'safety' | 'needs' | 'evidence';
export type Priority = 'urgent' | 'high' | 'routine';

export const SERVICE_IDS: ServiceId[] = ['medical', 'counselling', 'shelter', 'legal', 'police'];
export const SECTION_IDS: SectionId[] = ['what', 'when', 'injuries', 'children', 'safety', 'needs', 'evidence'];

export type Sections = Record<SectionId, string>;

export type AccessMatrix = Record<ServiceId, SectionId[]>;

export interface ContactPrefs {
  mode: 'none' | 'call';
  time?: 'morning' | 'afternoon' | 'evening';
  cover?: 'clinic' | 'school' | 'equb';
}

export interface StaffMember {
  id: string;
  name: string;
  service: ServiceId;
  place: string;
}

export interface AccessLogEntry {
  at: string;
  staffName: string;
  service: ServiceId;
  place: string;
  sections: SectionId[];
  reason: string;
}

export interface ServiceNote {
  at: string;
  staffName: string;
  service: ServiceId;
  text: string;
}

export interface AccessRequest {
  id: string;
  at: string;
  staffName: string;
  service: ServiceId;
  section: SectionId;
  reason: string;
  status: 'pending' | 'allowed' | 'denied';
}

export interface Passport {
  code: string;
  pin?: string;
  createdAt: string;
  language: Lang;
  priority: Priority;
  sections: Sections;
  access: AccessMatrix;
  contact: ContactPrefs;
  log: AccessLogEntry[];
  notes: ServiceNote[];
  requests: AccessRequest[];
  closed: boolean;
  sample?: boolean;
}
