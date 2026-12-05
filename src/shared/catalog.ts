import type { Lang, SectionId, ServiceId } from './types';

export interface Text {
  en: string;
  am: string;
}

export const pick = (text: Text, lang: Lang) => text[lang];

export const SECTIONS: { id: SectionId; label: Text }[] = [
  { id: 'what', label: { en: 'What happened', am: 'ምን ሆነ' } },
  { id: 'when', label: { en: 'When', am: 'መቼ' } },
  { id: 'injuries', label: { en: 'Injuries', am: 'ጉዳት' } },
  { id: 'children', label: { en: 'Children', am: 'ልጆች' } },
  { id: 'safety', label: { en: 'Safety now', am: 'አሁን ያለው ደህንነት' } },
  { id: 'needs', label: { en: 'What I need', am: 'የሚያስፈልገኝ' } },
  { id: 'evidence', label: { en: 'Evidence', am: 'ማስረጃ' } },
];

export const SERVICES: { id: ServiceId; label: Text; short: Text }[] = [
  { id: 'medical', label: { en: 'Medical care', am: 'ሕክምና' }, short: { en: 'Medical', am: 'ሕክምና' } },
  { id: 'counselling', label: { en: 'Counselling', am: 'የሥነ ልቦና ምክር' }, short: { en: 'Counsel', am: 'ምክር' } },
  { id: 'shelter', label: { en: 'Safe shelter', am: 'መጠለያ' }, short: { en: 'Shelter', am: 'መጠለያ' } },
  { id: 'legal', label: { en: 'Legal aid', am: 'የሕግ ድጋፍ' }, short: { en: 'Legal', am: 'ሕግ' } },
  { id: 'police', label: { en: 'Police', am: 'ፖሊስ' }, short: { en: 'Police', am: 'ፖሊስ' } },
];

export const sectionLabel = (id: SectionId, lang: Lang) =>
  pick(SECTIONS.find((s) => s.id === id)!.label, lang);

export const serviceLabel = (id: ServiceId, lang: Lang) =>
  pick(SERVICES.find((s) => s.id === id)!.label, lang);

export interface Helpline {
  id: string;
  number?: string;
  tel?: string;
  name: Text;
  desc: Text;
  tone: 'danger' | 'primary' | 'plain';
}

export const HELPLINES: Helpline[] = [
  {
    id: 'police',
    number: '991',
    tel: '991',
    name: { en: 'Police emergency', am: 'የፖሊስ ድንገተኛ' },
    desc: { en: 'If you are in danger now', am: 'አሁን አደጋ ላይ ከሆንሽ' },
    tone: 'danger',
  },
  {
    id: 'gbv',
    number: '7711',
    tel: '7711',
    name: { 
      en: 'National GBV helpline', 
      am: 'ብሔራዊ የጾታዊ ጥቃት መስመር' 
    },
    desc: { 
      en: 'Toll-free. A counsellor listens.', 
      am: 'ነፃ ጥሪ። አማካሪ ያዳምጥሻል።' 
    },
    tone: 'primary',
  },
  {
    id: 'ewla',
    number: '+251 11 550 8394',
    tel: '+251115508394',
    name: { en: 'EWLA free legal aid', am: 'ነፃ የሕግ ድጋፍ (ኢሴሕማ)' },
    desc: { en: 'Ethiopian Women Lawyers Association', am: 'የኢትዮጵያ ሴት የሕግ ባለሙያዎች ማኅበር' },
    tone: 'plain',
  },
  {
    id: 'osc',
    name: { 
      en: 'One-stop centre', 
      am: 'የአንድ ማዕከል አገልግሎት' 
    },

    desc: {
      en: 'Inside government hospitals: medical care, evidence, counselling and legal referral in one place. People see a hospital visit.',
      
      am: 'በመንግሥት ሆስፒታሎች ውስጥ፦ ሕክምና፣ ማስረጃ፣ ምክርና የሕግ ድጋፍ በአንድ ቦታ። ሰዎች የሚያዩት የሆስፒታል ጉብኝት ነው።',
    },
    tone: 'plain',
  },
];
