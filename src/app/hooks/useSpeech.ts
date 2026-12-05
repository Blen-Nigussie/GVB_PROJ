import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lang } from '../../shared/types';

interface RecognitionResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const LOCALE: Record<Lang, string> = { en: 'en-US', am: 'am-ET' };

export function useSpeech(lang: Lang) {
  const recRef = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const canListen = !!recognitionCtor();
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopListening = useCallback(() => {
    recRef.current?.stop();
  }, []);

  const listen = useCallback(
    (onText: (text: string) => void) => {
      const Ctor = recognitionCtor();
      if (!Ctor) return false;
      recRef.current?.abort();
      const rec = new Ctor();
      rec.lang = LOCALE[lang];
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = (e) => {
        let text = '';
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
        onText(text);
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      recRef.current = rec;
      rec.start();
      setListening(true);
      return true;
    },
    [lang],
  );

  const speak = useCallback(
    (text: string, id: number) => {
      if (!canSpeak) return;
      const synth = window.speechSynthesis;
      if (speakingId === id) {
        synth.cancel();
        setSpeakingId(null);
        return;
      }
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LOCALE[lang];
      const voice = synth.getVoices().find((v) => v.lang.startsWith(lang));
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.onend = () => setSpeakingId(null);
      setSpeakingId(id);
      synth.speak(u);
    },
    [canSpeak, lang, speakingId],
  );

  useEffect(
    () => () => {
      recRef.current?.abort();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    },
    [],
  );

  return { canListen, canSpeak, listening, listen, stopListening, speak, speakingId };
}
