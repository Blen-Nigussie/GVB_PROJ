import { useNavigate } from 'react-router-dom';
import type { useSpeech } from '../../hooks/useSpeech';
import { useStore } from '../../store';
import { shortcuts } from './shortcuts';

interface Props {
  speech: ReturnType<typeof useSpeech>;
  onStarter: (text: string) => void;
}

const GREETING_ID = 0;

export function Welcome({ speech, onStarter }: Props) {
  const { t, sharedStory } = useStore();
  const navigate = useNavigate();
  const speaking = speech.speakingId === GREETING_ID;

  return (
    <div className="welcome">
      <section className="welcome-card">
        <span className="welcome-avatar" aria-hidden="true">
          እ
        </span>
        <div className="grow">
          <p>{t.greeting}</p>
          {speech.canSpeak && (
            <button type="button" className="link-btn light" onClick={() => speech.speak(t.greeting, GREETING_ID)}>
              {speaking ? `■ ${t.stop}` : `🔊 ${t.listen}`}
            </button>
          )}
        </div>
      </section>

      <h2 className="welcome-ask">{t.welcomeAsk}</h2>
      <div className="action-tiles">
        {shortcuts(t, !!sharedStory).map((s) => (
          <button key={s.to} type="button" className={`action-tile ${s.tone}`} onClick={() => navigate(s.to)}>
            <span className="action-icon">{s.icon}</span>
            <strong>{s.label}</strong>
            <span className="small">{s.sub}</span>
          </button>
        ))}
      </div>

      <h2 className="welcome-ask">{t.startersTitle}</h2>
      <div className="starters">
        {t.starters.map((s) => (
          <button key={s} type="button" onClick={() => onStarter(s)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
