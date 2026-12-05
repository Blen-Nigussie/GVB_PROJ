import type { Lang, Priority } from '../types';
import { normalize } from '../lib/normalize';

export type Category =
  | 'danger'
  | 'sexual'
  | 'physical'
  | 'online'
  | 'child'
  | 'economic'
  | 'legal'
  | 'shame'
  | 'emotional';

const KEYWORDS: Record<Category, string[]> = {
  danger: ['kill', 'knife', 'gun', 'danger', 'tonight', 'threaten', 'ይገድለኛል', 'ቢላ', 'ሽጉጥ', 'አደጋ', 'ዛተ', 'ያስፈራራኛል'],
  sexual: ['rape', 'raped', 'forced', 'sex', 'touched', 'ደፈረ', 'ተደፈርኩ', 'ተገድጄ', 'አስገደደ'],
  physical: ['hit', 'beat', 'slap', 'kick', 'hurt', 'punch', 'pushed', 'bruise', 'መታኝ', 'ደበደበ', 'ይመታኛል', 'ጎዳኝ', 'ገፋኝ', 'ሰንበር'],
  online: ['photo', 'picture', 'video', 'telegram', 'tiktok', 'facebook', 'blackmail', 'ፎቶ', 'ቪዲዮ', 'ቴሌግራም', 'እያሰራጨ', 'አሰራጨ'],
  child: ['child marriage', 'marry me', 'wedding', 'under 18', 'ያለዕድሜ', 'ሊያጋቡኝ', 'ያገቡኛል', 'ሰርግ'],
  economic: ['money', 'salary', 'card', 'no money', 'ገንዘብ', 'ደመወዝ', 'ካርዴን'],
  legal: ['police', 'court', 'lawyer', 'legal', 'divorce', 'ፖሊስ', 'ፍርድ', 'ጠበቃ', 'ሕግ', 'ፍቺ'],
  shame: ['ashamed', 'shame', 'my fault', 'believe me', 'embarrass', 'አፍራለሁ', 'ሀፍረት', 'ጥፋቴ', 'አያምነኝም'],
  emotional: ['scared', 'afraid', 'alone', 'sad', 'cry', 'ፈራሁ', 'እፈራለሁ', 'ብቻዬን', 'አዝኛለሁ'],
};

export interface Triage {
  categories: Category[];
  matched: string[];
  urgency: Priority;
}

export function detect(text: string): Triage {
  const t = normalize(text);
  const categories: Category[] = [];
  const matched: string[] = [];
  for (const [category, words] of Object.entries(KEYWORDS) as [Category, string[]][]) {
    const hits = words.filter((w) => t.includes(normalize(w)));
    if (hits.length) {
      categories.push(category);
      matched.push(...hits);
    }
  }
  return { categories, matched: [...new Set(matched)].slice(0, 4), urgency: urgencyOf(categories) };
}

function urgencyOf(c: Category[]): Priority {
  if (c.includes('danger') || c.includes('sexual')) return 'urgent';
  if (c.some((x) => x === 'physical' || x === 'child' || x === 'online')) return 'high';
  return 'routine';
}

export const VIOLENCE: Category[] = ['danger', 'sexual', 'physical', 'online', 'child', 'economic'];

export const isDisclosure = (t: Triage) => t.categories.some((c) => VIOLENCE.includes(c));

const RANK: Record<Priority, number> = { routine: 0, high: 1, urgent: 2 };
export const maxPriority = (a: Priority, b: Priority): Priority => (RANK[a] >= RANK[b] ? a : b);

const REPLIES: Record<Category, Record<Lang, string>> = {
  danger: {
    en: 'Your safety comes first. If you can, call Police on 991 now, or the free helpline 7711. If you cannot speak, move toward other people or a neighbour you trust.',
    am: 'ደህንነትሽ ይቀድማል። ከቻልሽ አሁን ፖሊስ 991 ወይም ነፃውን መስመር 7711 ደውዪ። መናገር ካልቻልሽ ወደ ሰዎች ወይም ወደምታምኚው ጎረቤት ሂጂ።',
  },
  shame: {
    en: 'This is not your fault. The shame is his, not yours. You do not have to tell your family.',
    am: 'ይህ ያንቺ ጥፋት አይደለም። ሀፍረቱ የሱ እንጂ ያንቺ አይደለም። ለቤተሰብሽ መናገር የለብሽም።',
  },
  sexual: {
    en: 'I am so sorry. Within 72 hours, a one-stop centre can give medicine that prevents HIV and pregnancy, and record evidence. You do not have to go to the police to get care.',
    am: 'በጣም አዝናለሁ። በ72 ሰዓታት ውስጥ የአንድ ማዕከል አገልግሎት ኤች.አይ.ቪንና እርግዝናን የሚከላከል መድኃኒት ይሰጣል፤ ማስረጃም ይመዘግባል። ሕክምና ለማግኘት ፖሊስ መሄድ ግዴታ አይደለም።',
  },
  physical: {
    en: 'No one has the right to hurt you. A health centre can treat you and write a medical report, which helps if you choose legal action later.',
    am: 'ማንም ሊጎዳሽ መብት የለውም። ጤና ጣቢያ ያክምሻል፤ የሕክምና ማስረጃም ይጽፍልሻል። ይህ በኋላ ሕጋዊ እርምጃ ብትወስጂ ይጠቅምሻል።',
  },
  online: {
    en: 'Sharing your private images without consent is abuse. Do not delete the messages yet: save screenshots as a note here, then block and report the account.',
    am: 'ያለፈቃድሽ የግል ምስልሽን ማሰራጨት ጥቃት ነው። መልዕክቶቹን ገና አታጥፊ፤ ስክሪንሾቱን እዚህ እንደ ማስታወሻ አስቀምጪ፤ ከዚያ አካውንቱን አግጂና ሪፖርት አድርጊ።',
  },
  child: {
    en: 'Marriage under 18 is against the law in Ethiopia. A girl at risk can get help from 7711 or the woreda Women and Children office.',
    am: 'በኢትዮጵያ ከ18 ዓመት በታች ጋብቻ በሕግ የተከለከለ ነው። አደጋ ላይ ያለች ልጅ በ7711 ወይም በወረዳ የሴቶችና ሕፃናት ጽ/ቤት እርዳታ ማግኘት ትችላለች።',
  },
  economic: {
    en: 'Keeping your money from you is also abuse. Your hidden Freedom Fund can help you plan money of your own.',
    am: 'ገንዘብሽን መከልከልም ጥቃት ነው። የተደበቀው የነፃነት ቁጠባሽ የራስሽን ገንዘብ ለማቀድ ይረዳሻል።',
  },
  legal: {
    en: 'Free legal aid exists: EWLA gives advice on +251 11 550 8394. Whether to involve the police is your decision.',
    am: 'ነፃ የሕግ ድጋፍ አለ፤ የኢትዮጵያ ሴት የሕግ ባለሙያዎች ማኅበር በ+251 11 550 8394 ምክር ይሰጣል። ፖሊስ ማሳተፍ ያንቺ ውሳኔ ነው።',
  },
  emotional: {
    en: 'What you feel makes sense, and you are not alone. Most women who face violence never tell anyone. You just did.',
    am: 'የሚሰማሽ ትክክል ነው፤ ብቻሽን አይደለሽም። ጥቃት የደረሰባቸው አብዛኞቹ ሴቶች ለማንም አይናገሩም። አንቺ ግን አሁን ተናገርሽ።',
  },
};

const FALLBACK: Record<Lang, string> = {
  en: 'Thank you for telling me. Whatever happened, it is not your fault. Tell me more when you are ready, or choose what you need below.',
  am: 'ስለነገርሽኝ አመሰግናለሁ። የሆነው ምንም ይሁን ጥፋቱ ያንቺ አይደለም። ዝግጁ ስትሆኚ ተጨማሪ ንገሪኝ፤ ወይም ከታች የሚያስፈልግሽን ምረጪ።',
};

const ORDER: Category[] = ['danger', 'shame', 'sexual', 'physical', 'online', 'child', 'economic', 'legal', 'emotional'];

export function replyFor(t: Triage, lang: Lang): string {
  const chosen = ORDER.filter((c) => t.categories.includes(c)).slice(0, 2);
  if (!chosen.length) return FALLBACK[lang];
  return chosen.map((c) => REPLIES[c][lang]).join(' ');
}

export const CATEGORY_LABEL: Record<Category, Record<Lang, string>> = {
  danger: { en: 'immediate danger', am: 'አስቸኳይ አደጋ' },
  sexual: { en: 'sexual violence', am: 'ጾታዊ ጥቃት' },
  physical: { en: 'physical violence', am: 'አካላዊ ጥቃት' },
  online: { en: 'online abuse', am: 'የኦንላይን ጥቃት' },
  child: { en: 'child marriage', am: 'ያለዕድሜ ጋብቻ' },
  economic: { en: 'economic abuse', am: 'ኢኮኖሚያዊ ጥቃት' },
  legal: { en: 'legal question', am: 'የሕግ ጥያቄ' },
  shame: { en: 'shame', am: 'ሀፍረት' },
  emotional: { en: 'fear or sadness', am: 'ፍርሃት ወይም ሀዘን' },
};
