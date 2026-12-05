import type { Text } from '../../shared/catalog';

export type DisguiseId = 'equb' | 'todo' | 'notes' | 'currency' | 'calendar';

export type SecretKind = 'number' | 'word' | 'day';

export interface DisguiseInfo {
  id: DisguiseId;
  icon: string;
  tabTitle: string;
  color: string;
  name: Text;
  tagline: Text;
  how: Text;
  secretKind: SecretKind;
  secretLabel: Text;
  defaultSecret: string;
  sos: { action: Text; confirm: Text; done: Text; body: Text };
}

export interface DisguiseChoice {
  id: DisguiseId;
  secret: string;
  color?: string;
}

export const COLORS: { value: string; name: string }[] = [
  { value: '#1d4f91', name: 'Blue' },
  { value: '#5b3cc4', name: 'Purple' },
  { value: '#0f766e', name: 'Teal' },
  { value: '#c2410c', name: 'Orange' },
  { value: '#be185d', name: 'Pink' },
  { value: '#b7791f', name: 'Gold' },
  { value: '#374151', name: 'Grey' },
];

export const DISGUISES: DisguiseInfo[] = [
  {
    id: 'equb',
    icon: '💰',
    tabTitle: 'Equb Book',
    color: '#1d4f91',
    name: { en: 'Equb book', am: 'የእቁብ ደብተር' },
    tagline: { en: 'Save together, grow together', am: 'አብረን እንቆጥባለን፣ አብረን እናድጋለን' },
    how: {
      en: 'Open it: type your secret amount in "Add payment".',
      am: 'ለመክፈት፦ ሚስጥራዊ መጠንሽን "ክፍያ ጨምር" ላይ ጻፊ።',
    },
    secretKind: 'number',
    secretLabel: { en: 'Secret amount', am: 'ሚስጥራዊ መጠን' },
    defaultSecret: '2580',
    sos: {
      action: { en: 'Remind members', am: 'አባላትን አስታውስ' },
      confirm: { en: 'Send a payment reminder to all unpaid members?', am: 'ላልከፈሉ አባላት በሙሉ የክፍያ ማስታወሻ ይላክ?' },
      done: { en: 'Reminder sent', am: 'ማስታወሻ ተልኳል' },
      body: { en: 'All unpaid members got an SMS reminder.', am: 'ያልከፈሉ አባላት በሙሉ የኤስኤምኤስ ማስታወሻ ደርሷቸዋል።' },
    },
  },
  {
    id: 'todo',
    icon: '✅',
    tabTitle: 'Tasks',
    color: '#5b3cc4',
    name: { en: 'To-do list', am: 'የሥራ ዝርዝር' },
    tagline: { en: 'Plan your day', am: 'ቀንሽን አቅጂ' },
    how: {
      en: 'Open it: add your secret word as a task.',
      am: 'ለመክፈት፦ ሚስጥራዊ ቃልሽን እንደ ሥራ ጨምሪ።',
    },
    secretKind: 'word',
    secretLabel: { en: 'Secret word', am: 'ሚስጥራዊ ቃል' },
    defaultSecret: 'sunflower',
    sos: {
      action: { en: 'Share list', am: 'ዝርዝሩን አጋራ' },
      confirm: { en: 'Share this list with your family group?', am: 'ይህ ዝርዝር ለቤተሰብ ቡድን ይጋራ?' },
      done: { en: 'List shared', am: 'ዝርዝሩ ተጋርቷል' },
      body: { en: 'Your family group got the list.', am: 'የቤተሰብ ቡድንሽ ዝርዝሩ ደርሶታል።' },
    },
  },
  {
    id: 'notes',
    icon: '📝',
    tabTitle: 'Notes',
    color: '#b7791f',
    name: { en: 'Notes', am: 'ማስታወሻ' },
    tagline: { en: 'Write it down, keep it simple', am: 'ጻፊው፣ ቀላል አድርጊው' },
    how: {
      en: 'Open it: type your secret word in search.',
      am: 'ለመክፈት፦ ሚስጥራዊ ቃልሽን በፍለጋ ጻፊ።',
    },
    secretKind: 'word',
    secretLabel: { en: 'Secret word', am: 'ሚስጥራዊ ቃል' },
    defaultSecret: 'sunflower',
    sos: {
      action: { en: 'Back up', am: 'ምትኬ አስቀምጥ' },
      confirm: { en: 'Back up your notes now?', am: 'ማስታወሻዎችሽ አሁን ይቀመጡ?' },
      done: { en: 'Backup done', am: 'ምትኬ ተቀምጧል' },
      body: { en: 'Your notes are saved.', am: 'ማስታወሻዎችሽ ተቀምጠዋል።' },
    },
  },
  {
    id: 'currency',
    icon: '💱',
    tabTitle: 'Converter',
    color: '#0f766e',
    name: { en: 'Currency converter', am: 'የምንዛሪ መቀየሪያ' },
    tagline: { en: 'Quick and easy conversion', am: 'ፈጣንና ቀላል የምንዛሪ መቀየሪያ' },
    how: {
      en: 'Open it: convert your secret amount.',
      am: 'ለመክፈት፦ ሚስጥራዊ መጠንሽን ቀይሪ።',
    },
    secretKind: 'number',
    secretLabel: { en: 'Secret amount', am: 'ሚስጥራዊ መጠን' },
    defaultSecret: '2580',
    sos: {
      action: { en: 'Rate alert', am: 'የምንዛሪ ማሳወቂያ' },
      confirm: { en: 'Get an alert when the dollar rate changes?', am: 'የዶላር ምንዛሪ ሲቀየር ማሳወቂያ ይምጣልሽ?' },
      done: { en: 'Alert set', am: 'ማሳወቂያ ተዘጋጅቷል' },
      body: { en: 'We will tell you when the rate changes.', am: 'ምንዛሪው ሲቀየር እናሳውቅሻለን።' },
    },
  },
  {
    id: 'calendar',
    icon: '📅',
    tabTitle: 'Calendar',
    color: '#c2410c',
    name: { en: 'Calendar', am: 'የቀን መቁጠሪያ' },
    tagline: { en: 'Never miss a day', am: 'ምንም ቀን እንዳያመልጥሽ' },
    how: {
      en: 'Open it: tap your secret date 3 times.',
      am: 'ለመክፈት፦ ሚስጥራዊ ቀንሽን 3 ጊዜ ንኪ።',
    },
    secretKind: 'day',
    secretLabel: { en: 'Secret date', am: 'ሚስጥራዊ ቀን' },
    defaultSecret: '25',
    sos: {
      action: { en: 'Share my day', am: 'ቀኔን አጋራ' },
      confirm: { en: "Share today's plan with your family?", am: 'የዛሬው እቅድ ለቤተሰብ ይጋራ?' },
      done: { en: 'Plan shared', am: 'እቅዱ ተጋርቷል' },
      body: { en: "Your family got today's plan.", am: 'ቤተሰብሽ የዛሬውን እቅድ ተቀብለዋል።' },
    },
  },
];

export const disguiseInfo = (id: DisguiseId) => DISGUISES.find((d) => d.id === id)!;

export const sameSecret = (input: string, secret: string) =>
  input.trim().toLowerCase() === secret.trim().toLowerCase();

export function secretIsValid(kind: SecretKind, value: string): boolean {
  const v = value.trim();
  if (kind === 'number') return /^\d{3,6}$/.test(v);
  if (kind === 'day') return /^\d{1,2}$/.test(v) && Number(v) >= 1 && Number(v) <= 28;
  return v.length >= 3;
}
