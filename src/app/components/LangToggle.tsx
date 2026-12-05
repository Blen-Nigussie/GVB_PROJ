import { useStore } from '../store';

export function LangToggle({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { lang, setLang } = useStore();
  return (
    <div className={`lang-toggle ${tone}`} role="group" aria-label="Language">
      <button type="button" aria-pressed={lang === 'am'} onClick={() => setLang('am')}>
        አማ
      </button>
      <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
        EN
      </button>
    </div>
  );
}
