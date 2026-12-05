import type { Lang } from '../types';

const AM_DAYS = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
const pad = (n: number) => String(n).padStart(2, '0');

export function shortTime(iso: string, lang: Lang = 'en'): string {
  const d = new Date(iso);
  const day = lang === 'am' ? AM_DAYS[d.getDay()] : d.toLocaleDateString('en-GB', { weekday: 'short' });
  return `${day} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const birr = (n: number) => n.toLocaleString('en-US');

export const mmss = (seconds: number) => `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;

export function joinList(items: string[], lang: Lang): string {
  if (items.length < 2) return items.join('');
  const last = items[items.length - 1];
  return `${items.slice(0, -1).join(lang === 'am' ? '፣ ' : ', ')} ${lang === 'am' ? 'እና' : 'and'} ${last}`;
}
