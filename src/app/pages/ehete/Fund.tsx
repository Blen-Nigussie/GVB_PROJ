import { birr } from '../../../shared/lib/format';
import { EheteHeader } from '../../components/EheteHeader';
import { useStore } from '../../store';

export function Fund() {
  const { t, fund, addSaving, toggleReady } = useStore();
  const pct = Math.min(100, Math.round((fund.saved / fund.goal) * 100));
  const weeks = Math.max(0, Math.ceil((fund.goal - fund.saved) / fund.weekly));

  return (
    <div className="eh">
      <EheteHeader title={t.fundTitle} backTo="/ehete" />
      <main className="eh-main stack">
        <p className="muted">{t.fundIntro}</p>

        <section className="card fund">
          <div className="spread">
            <span className="muted small">{t.saved}</span>
            <span className="muted small">
              {t.goal} {birr(fund.goal)}
            </span>
          </div>
          <div className="fund-amount">
            {birr(fund.saved)} <small>ETB</small>
          </div>
          <div className="bar green">
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="small">
            {t.weekly} {birr(fund.weekly)} ETB · <strong>{weeks}</strong> {t.weeksLeft}
          </p>
          <button type="button" className="btn eh-btn block" onClick={() => addSaving(fund.weekly)}>
            + {t.addSaving} ({birr(fund.weekly)})
          </button>
        </section>

        <section className="card">
          <h3>{t.readyTitle}</h3>
          <ul className="checklist">
            {t.ready.map((item, i) => (
              <li key={i}>
                <label>
                  <input type="checkbox" checked={fund.ready.includes(i)} onChange={() => toggleReady(i)} />
                  {item}
                </label>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
