import { useState } from 'react';
import { useStore } from '../../store';
import { DisguiseFrame } from '../DisguiseFrame';
import { SosButton } from '../SosButton';
import { useUnlock } from '../useDisguise';

const TXT = {
  en: {
    title: 'Notes',
    search: 'Search notes',
    newNote: 'New note',
    save: 'Save',
    empty: 'No notes found.',
    notes: [
      { title: 'Shopping', body: 'Onions, tomatoes, berbere, coffee, soap' },
      { title: 'Class timetable', body: 'Mon: maths, physics · Tue: English, history · Wed: biology' },
      { title: 'Recipe: shiro', body: 'Oil, onion, garlic, shiro powder, water. Cook slowly 15 minutes.' },
    ],
  },
  am: {
    title: 'ማስታወሻ',
    search: 'ማስታወሻ ፈልጊ',
    newNote: 'አዲስ ማስታወሻ',
    save: 'አስቀምጪ',
    empty: 'ምንም ማስታወሻ አልተገኘም።',
    notes: [
      { title: 'ግዢ', body: 'ሽንኩርት፣ ቲማቲም፣ በርበሬ፣ ቡና፣ ሳሙና' },
      { title: 'የክፍል ፕሮግራም', body: 'ሰኞ፦ ሂሳብ፣ ፊዚክስ · ማክሰኞ፦ እንግሊዝኛ፣ ታሪክ · ረቡዕ፦ ባዮሎጂ' },
      { title: 'የሽሮ አሠራር', body: 'ዘይት፣ ሽንኩርት፣ ነጭ ሽንኩርት፣ የሽሮ ዱቄት፣ ውሃ። ለ15 ደቂቃ በቀስታ አብስዪ።' },
    ],
  },
};

interface Item {
  title: string;
  body: string;
}

export function NotesHome() {
  const { lang } = useStore();
  const x = TXT[lang];
  const tryUnlock = useUnlock();
  const [notes, setNotes] = useState<Item[]>(x.notes);
  const [query, setQuery] = useState('');
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState('');

  const search = (value: string) => {
    if (tryUnlock(value)) {
      setQuery('');
      return;
    }
    setQuery(value);
  };

  const save = () => {
    const text = draft.trim();
    if (text) {
      const [title, ...rest] = text.split('\n');
      setNotes((n) => [{ title, body: rest.join(' ') }, ...n]);
    }
    setDraft('');
    setWriting(false);
  };

  const q = query.trim().toLowerCase();
  const shown = notes.filter((n) => !q || `${n.title} ${n.body}`.toLowerCase().includes(q));

  return (
    <DisguiseFrame title={x.title}>
      <input className="input" type="search" value={query} placeholder={`🔍 ${x.search}`} onChange={(e) => search(e.target.value)} />

      {writing ? (
        <section className="card stack">
          <textarea className="input" rows={5} value={draft} autoFocus onChange={(e) => setDraft(e.target.value)} />
          <button type="button" className="btn dg-btn" onClick={save}>
            {x.save}
          </button>
        </section>
      ) : (
        <button type="button" className="btn dg-btn" onClick={() => setWriting(true)}>
          + {x.newNote}
        </button>
      )}

      {shown.length === 0 && <p className="muted">{x.empty}</p>}
      <div className="notes-grid">
        {shown.map((n, i) => (
          <article key={i} className="card note">
            <strong>{n.title}</strong>
            <p className="small muted">{n.body}</p>
          </article>
        ))}
      </div>

      <SosButton icon="☁" />
    </DisguiseFrame>
  );
}
