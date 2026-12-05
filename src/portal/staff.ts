import type { StaffMember } from '../shared/types';

export const STAFF: StaffMember[] = [
  { id: 'nurse', name: 'Nurse Meseret', service: 'medical', place: 'One-stop centre, Lideta' },
  { id: 'counsellor', name: 'Counsellor Hanna', service: 'counselling', place: '7711 helpline' },
  { id: 'lawyer', name: 'Lawyer Selam', service: 'legal', place: 'Legal aid office, Bole' },
  { id: 'shelter', name: 'Officer Tigist', service: 'shelter', place: 'Safe house, Addis Ababa' },
];

export const REASONS = [
  'She is here with me now',
  'Referral follow-up',
  'Preparing for her appointment',
];
