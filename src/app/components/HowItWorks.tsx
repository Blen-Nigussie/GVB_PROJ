import { useStore } from '../store';

export function HowItWorks() {
  const { t } = useStore();
  return (
    <div className="how">
      <strong>{t.howTitle}</strong>
      <ol>
        {t.how.map((step, i) => (
          <li key={i}>
            <span className="how-num">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
