import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { EheteHeader } from '../../components/EheteHeader';
import { HowItWorks } from '../../components/HowItWorks';
import { useSpeech } from '../../hooks/useSpeech';
import { useStore } from '../../store';
import { shortcuts } from './shortcuts';
import { Welcome } from './Welcome';

export function Chat() {
  const { t, lang, chat, send, saveNote, sharedStory } = useStore();
  const navigate = useNavigate();
  const speech = useSpeech(lang);
  const [draft, setDraft] = useState('');
  const [fromVoice, setFromVoice] = useState(false);
  const [micError, setMicError] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat.length]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    send(draft);
    setDraft('');
    setFromVoice(false);
  };

  const mic = () => {
    if (speech.listening) {
      speech.stopListening();
      return;
    }
    const ok = speech.listen((text) => {
      setDraft(text);
      setFromVoice(true);
    });
    setMicError(!ok);
  };

  return (
    <div className="eh">
      <EheteHeader />

      <main className="chat" aria-live="polite">
        {chat.length === 0 && <Welcome speech={speech} onStarter={setDraft} />}

        {chat.map((item) => {
          switch (item.kind) {
            case 'her':
              return (
                <div key={item.id} className="msg her">
                  <p>{item.text}</p>
                  <button type="button" className="link-btn" onClick={() => saveNote(item.text)}>
                    🔒 {t.saveNote}
                  </button>
                </div>
              );
            case 'ehete':
              return (
                <Bubble
                  key={item.id}
                  id={item.id}
                  text={item.text}
                  matched={item.matched}
                  whyLabel={t.why}
                  speech={speech}
                  listenLabel={t.listen}
                  stopLabel={t.stop}
                />
              );
            case 'once':
              return (
                <div key={item.id} className="once-card">
                  <strong>📘 {t.tellOnceTitle}</strong>
                  <HowItWorks />
                  <button type="button" className="btn eh-btn" onClick={() => navigate('/ehete/story')}>
                    {t.tellOnceGo}
                  </button>
                </div>
              );
            case 'saved':
              return (
                <p key={item.id} className="system-line">
                  🔒 {t.noteSaved}
                </p>
              );
          }
        })}
        <div ref={endRef} />
      </main>

      {chat.length > 0 && (
        <nav className="chips" aria-label="Shortcuts">
          {shortcuts(t, !!sharedStory).map((s) => (
            <button key={s.to} type="button" onClick={() => navigate(s.to)}>
              {s.icon} {s.label}
            </button>
          ))}
        </nav>
      )}

      <form className="composer" onSubmit={submit}>
        {(speech.listening || fromVoice || micError) && (
          <p className="composer-hint">
            {micError ? t.micUnsupported : speech.listening ? t.listening : t.checkText}
          </p>
        )}
        <div className="row">
          <textarea
            className="input"
            rows={1}
            value={draft}
            placeholder={t.typeHere}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) submit(e);
            }}
          />
          <button
            type="button"
            className={`mic-btn ${speech.listening ? 'on' : ''}`}
            aria-label={t.mic}
            aria-pressed={speech.listening}
            onClick={mic}
          >
            🎤
          </button>
          <button type="submit" className="btn eh-btn" disabled={!draft.trim()}>
            {t.sendMsg}
          </button>
        </div>
        <p className="ai-note">{t.aiNote}</p>
      </form>
    </div>
  );
}

interface BubbleProps {
  id: number;
  text: string;
  matched?: string[];
  whyLabel?: string;
  listenLabel: string;
  stopLabel: string;
  speech: ReturnType<typeof useSpeech>;
}

function Bubble({ id, text, matched, whyLabel, listenLabel, stopLabel, speech }: BubbleProps) {
  const speaking = speech.speakingId === id;
  return (
    <div className="msg ehete">
      <p>{text}</p>
      <div className="row">
        {speech.canSpeak && (
          <button type="button" className="link-btn" onClick={() => speech.speak(text, id)}>
            {speaking ? `■ ${stopLabel}` : `🔊 ${listenLabel}`}
          </button>
        )}
        {matched && matched.length > 0 && (
          <details className="why">
            <summary>{whyLabel}</summary>
            {matched.map((w) => (
              <span key={w} className="pill">
                {w}
              </span>
            ))}
          </details>
        )}
      </div>
    </div>
  );
}
