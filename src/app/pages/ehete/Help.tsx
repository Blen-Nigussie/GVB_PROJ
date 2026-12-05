import { HELPLINES, pick } from '../../../shared/catalog';
import { shortTime } from '../../../shared/lib/format';
import { EheteHeader } from '../../components/EheteHeader';
import { useStore } from '../../store';

export function Help() {
  const { t, lang, notes } = useStore();

  return (
    <div className="eh">
      <EheteHeader title={t.helpTitle} backTo="/ehete" />
      <main className="eh-main stack">
        <p className="muted">{t.helpIntro}</p>

        {HELPLINES.map((h) => (
          <section key={h.id} className={`card helpline ${h.tone}`}>
            <div className="grow">
              <strong>{pick(h.name, lang)}</strong>
              <p className="small muted">{pick(h.desc, lang)}</p>
            </div>
            {h.tel && (
              <a className="btn call" href={`tel:${h.tel}`}>
                ☎ {h.number}
              </a>
            )}
          </section>
        ))}

        {notes.length > 0 && (
          <section className="card">
            <h3>🔒 {t.locked}</h3>
            <ul className="log">
              {notes.map((n, i) => (
                <li key={i}>
                  <span className="muted small">{shortTime(n.at, lang)}</span>
                  <span>{n.text}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
