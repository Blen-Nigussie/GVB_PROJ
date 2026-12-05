import type { AccessMatrix, Lang, Sections } from '../types';
import { normalize } from '../lib/normalize';
import { CATEGORY_LABEL, type Category, type Triage } from './triage';

const has = (text: string, words: string[]) => {
  const t = normalize(text);
  return words.some((w) => t.includes(normalize(w)));
};

const WHEN: { words: string[]; en: string; am: string }[] = [
  { words: ['last night', 'ትናንት ማታ', 'ትላንት ማታ'], en: 'Last night', am: 'ትናንት ማታ' },
  { words: ['yesterday', 'ትናንት', 'ትላንት'], en: 'Yesterday', am: 'ትናንት' },
  { words: ['today', 'this morning', 'ዛሬ'], en: 'Today', am: 'ዛሬ' },
  { words: ['last week', 'ባለፈው ሳምንት'], en: 'Last week', am: 'ባለፈው ሳምንት' },
];

export function draftStory(herWords: string[], triages: Triage[], notesCount: number, lang: Lang): Sections {
  const all = herWords.join(' ');
  const allCats: Category[] = [...new Set(triages.flatMap((t) => t.categories))];
  const cats = allCats.filter((c) => c !== 'emotional' && c !== 'legal');
  const L = (en: string, am: string) => (lang === 'am' ? am : en);

  const kinds = cats.filter((c) => c !== 'shame').map((c) => CATEGORY_LABEL[c][lang]);
  const what = [kinds.join(', '), herWords[0] ? `“${herWords[0]}”` : ''].filter(Boolean).join('. ');

  const when = WHEN.find((w) => has(all, w.words));
  const urgent = triages.some((t) => t.urgency === 'urgent');

  const needs: string[] = [];
  if (cats.includes('physical') || cats.includes('sexual')) needs.push(L('medical care', 'ሕክምና'));
  needs.push(L('someone to talk to', 'የሚያዳምጠኝ ሰው'));
  if (urgent || cats.includes('danger')) needs.push(L('a safe place', 'ደህና ቦታ'));
  if (allCats.includes('online') || allCats.includes('legal')) needs.push(L('legal advice', 'የሕግ ምክር'));

  return {
    what,
    when: when ? when[lang] : '',
    injuries: has(all, ['bruise', 'blood', 'pain', 'broken', 'ሰንበር', 'ደም', 'ያመኛል', 'ተሰበረ'])
      ? L('Injuries mentioned. Please describe them.', 'ጉዳት ተጠቅሷል። እባክሽ ግለጪው።')
      : '',
    children: has(all, ['child', 'children', 'kids', 'ልጆች', 'ልጄ', 'ልጆቼ']) ? L('Children mentioned', 'ልጆች ተጠቅሰዋል') : '',
    safety: urgent ? L('Not safe right now', 'አሁን ደህና አይደለሁም') : '',
    needs: needs.join(', '),
    evidence: notesCount ? L(`${notesCount} dated, locked notes`, `${notesCount} ቀን ያላቸው የተቆለፉ ማስታወሻዎች`) : '',
  };
}

export function suggestAccess(): AccessMatrix {
  return {
    medical: ['what', 'when', 'injuries'],
    counselling: ['what', 'children', 'safety', 'needs'],
    shelter: ['what', 'children', 'safety'],
    legal: ['what', 'when', 'injuries', 'evidence'],
    police: [],
  };
}
