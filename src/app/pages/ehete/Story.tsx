import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { draftStory } from '../../../shared/ai/storyDraft';
import { SECTIONS, pick } from '../../../shared/catalog';
import type { SectionId, Sections } from '../../../shared/types';
import { EheteHeader } from '../../components/EheteHeader';
import { useStore } from '../../store';

export function Story() {
  const { t, lang, story, setStory, herWords, triages, notes } = useStore();
  const navigate = useNavigate();

  const [initial] = useState<Sections>(() => story ?? draftStory(herWords, triages, notes.length, lang));
  const [sections, setSections] = useState<Sections>(initial);
  const aiFilled = (id: SectionId) => !story && !!initial[id] && sections[id] === initial[id];

  const next = () => {
    setStory(sections);
    navigate('/ehete/share');
  };

  return (
    <div className="eh">
      <EheteHeader title={t.storyTitle} backTo="/ehete" />
      <Steps at={1} />
      <main className="eh-main stack">
        <p className="muted">{t.storyIntro}</p>
        {SECTIONS.map((s) => (
          <label key={s.id} className="field">
            <span className="spread">
              {pick(s.label, lang)}
              {aiFilled(s.id) && <em className="ai-tag">✨ {t.aiFilled}</em>}
            </span>
            <textarea
              className="input"
              rows={s.id === 'what' ? 3 : 2}
              value={sections[s.id]}
              onChange={(e) => setSections({ ...sections, [s.id]: e.target.value })}
            />
          </label>
        ))}
        <button type="button" className="btn eh-btn block" onClick={next}>
          {t.next}: {t.whoSees} →
        </button>
      </main>
    </div>
  );
}

export function Steps({ at }: { at: 1 | 2 | 3 }) {
  return (
    <ol className="steps" aria-label="Steps">
      {[1, 2, 3].map((n) => (
        <li key={n} className={n === at ? 'now' : n < at ? 'done' : ''}>
          {n < at ? '✓' : n}
        </li>
      ))}
    </ol>
  );
}
