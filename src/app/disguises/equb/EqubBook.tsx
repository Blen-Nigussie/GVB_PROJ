import { Link } from 'react-router-dom';
import { birr } from '../../../shared/lib/format';
import { useStore } from '../../store';
import { DisguiseFrame } from '../DisguiseFrame';
import { SosButton } from '../SosButton';

export function EqubBook() {
  const { t, members, share } = useStore();
  const collected = members.reduce((sum, m) => sum + m.paid, 0);
  const total = members.length * share;

  return (
    <DisguiseFrame title={t.appName} subtitle={t.groupName}>
      <section className="card">
        <div className="spread">
          <span className="muted small">{t.pot}</span>
          <span className="muted small">{t.round}</span>
        </div>
        <div className="big-number">
          {birr(collected)} <small>/ {birr(total)} ETB</small>
        </div>
        <div className="bar">
          <span style={{ width: `${(collected / total) * 100}%` }} />
        </div>
        <span className="muted small">{t.nextDraw}</span>
      </section>

      <div className="row split">
        <Link to="/pay" className="btn dg-btn">
          + {t.addPayment}
        </Link>
        <SosButton />
      </div>

      <section className="card">
        <h3 className="list-title">{t.members}</h3>
        <ul className="members">
          {members.map((m) => (
            <li key={m.id}>
              <span className="avatar">{m.name[0]}</span>
              <span className="grow">{m.name}</span>
              <span className={m.paid >= share ? 'paid' : 'due'}>
                {m.paid >= share ? `✓ ${t.paid}` : `${t.due} ${birr(share - m.paid)}`}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </DisguiseFrame>
  );
}
