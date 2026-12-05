import { useNavigate } from 'react-router-dom';
import { api } from '../../shared/api';
import { useReferrals } from '../../shared/api/live';
import { serviceLabel } from '../../shared/catalog';
import { shortTime } from '../../shared/lib/format';
import type { Priority } from '../../shared/types';
import { useSession, useStaff } from '../session';

const ORDER: Record<Priority, number> = { urgent: 0, high: 1, routine: 2 };
const COVER = { clinic: 'a clinic', school: 'the school', equb: 'the equb' };

export function Inbox() {
  const { markOpen } = useSession();
  const staff = useStaff();
  const navigate = useNavigate();
  const list = useReferrals(staff)
    .data.filter((p) => !p.closed && p.access[staff.service].length > 0)
    .sort((a, b) => ORDER[a.priority] - ORDER[b.priority] || b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="stack">
      <h1>Referrals for {serviceLabel(staff.service, 'en').toLowerCase()}</h1>
      <p className="muted">Stories where she ticked at least one part for your service. You see no names, only codes.</p>

      {list.length === 0 && <p className="card muted">No referrals right now.</p>}

      <div className="inbox">
        {list.map((p) => (
          <article key={p.code} className={`card inbox-item ${p.priority}`}>
            <div className="spread">
              <strong className="mono">{p.code}</strong>
              <span className={`pill ${p.priority}`}>{p.priority}</span>
            </div>
            <p className="small muted">
              Created {shortTime(p.createdAt)} · {p.language === 'am' ? 'Amharic' : 'English'} ·{' '}
              {p.access[staff.service].length} part(s) shared
              {p.sample ? ' · sample' : ''}
            </p>
            <p className="small">
              {p.contact.mode === 'call'
                ? `☎ She accepts a call in the ${p.contact.time}. If someone else answers, say you are from ${COVER[p.contact.cover ?? 'clinic']}.`
                : '✋ Do not contact her. She will come to you.'}
            </p>
            <button
              type="button"
              className="btn portal-btn small"
              onClick={async () => {
                if (!(await api.openReferral(p.code, staff, 'Referral follow-up'))) return;
                markOpen(p.code);
                navigate(`/case/${p.code}`);
              }}
            >
              Open (logged)
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
