import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { summarize } from '../../shared/ai/summary';
import { api } from '../../shared/api';
import { useStaffStory } from '../../shared/api/live';
import { SECTIONS, serviceLabel } from '../../shared/catalog';
import { shortTime } from '../../shared/lib/format';
import type { SectionId } from '../../shared/types';
import { useSession, useStaff } from '../session';

export function CaseView() {
  const { code = '' } = useParams();
  const { isOpen } = useSession();
  const staff = useStaff();
  const { data: passport, loading } = useStaffStory(code, staff);
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState<SectionId | null>(null);
  const [why, setWhy] = useState('');

  if (loading && !passport) return <p className="muted">Loading…</p>;

  if (!passport || !isOpen(code)) {
    return (
      <div className="narrow stack">
        <h1>Not opened</h1>
        <p className="muted">Open her story with her code and PIN first. Every opening is logged.</p>
        <Link to="/" className="btn portal-btn">
          Open a shared story
        </Link>
      </div>
    );
  }

  if (passport.closed) {
    return (
      <div className="narrow stack">
        <h1 className="mono">{passport.code}</h1>
        <p className="card">She stopped sharing this story. It can no longer be read.</p>
      </div>
    );
  }

  const visible = passport.access[staff.service];
  const myRequests = passport.requests.filter((r) => r.service === staff.service);
  const pendingFor = (id: SectionId) => myRequests.some((r) => r.section === id && r.status === 'pending');

  const sendRequest = () => {
    if (!asking || !why.trim()) return;
    void api.requestAccess(passport.code, staff, asking, why.trim());
    setAsking(null);
    setWhy('');
  };

  const addNote = () => {
    if (!note.trim()) return;
    void api.addNote(passport.code, staff, note.trim());
    setNote('');
  };

  return (
    <div className="case">
      <div className="case-head">
        <div>
          <h1 className="mono">{passport.code}</h1>
          <p className="muted small">
            Created {shortTime(passport.createdAt)} · told in {passport.language === 'am' ? 'Amharic' : 'English'} · you see
            what she shared with {serviceLabel(staff.service, 'en').toLowerCase()}
          </p>
        </div>
        <span className={`pill ${passport.priority}`}>{passport.priority}</span>
      </div>

      <section className="card ai-summary">
        <h2>✨ Summary for you</h2>
        <p>{summarize(passport, visible)}</p>
        <p className="small muted">Made only from the parts you can see. Read her own words below before acting.</p>
      </section>

      <div className="case-grid">
        <section className="stack">
          {SECTIONS.map((s) => {
            const canSee = visible.includes(s.id);
            const text = passport.sections[s.id]?.trim();
            if (!canSee) {
              return (
                <div key={s.id} className="card section locked">
                  <div className="spread">
                    <strong>🔒 {s.label.en}</strong>
                    {pendingFor(s.id) ? (
                      <span className="small muted">Asked, waiting for her</span>
                    ) : (
                      <button type="button" className="btn ghost small" onClick={() => setAsking(s.id)}>
                        Ask her
                      </button>
                    )}
                  </div>
                  <p className="small muted">Not shared with your service.</p>
                  {asking === s.id && (
                    <div className="stack ask">
                      <input
                        className="input"
                        placeholder="Why do you need it? She will read this."
                        value={why}
                        onChange={(e) => setWhy(e.target.value)}
                        autoFocus
                      />
                      <div className="row">
                        <button type="button" className="btn ghost small" onClick={() => setAsking(null)}>
                          Cancel
                        </button>
                        <button type="button" className="btn portal-btn small" disabled={!why.trim()} onClick={sendRequest}>
                          Send request
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            }
            return (
              <div key={s.id} className="card section">
                <strong>{s.label.en}</strong>
                <p className={text ? '' : 'muted'}>{text || 'She left this empty.'}</p>
              </div>
            );
          })}
        </section>

        <aside className="stack">
          <section className="card">
            <h2>Contact</h2>
            {passport.contact.mode === 'call' ? (
              <p>
                ☎ A call is OK in the <strong>{passport.contact.time}</strong>. If someone else answers, say you are from{' '}
                <strong>{passport.contact.cover}</strong>. Never say why you call.
              </p>
            ) : (
              <p>✋ Do not contact her. She will come to you.</p>
            )}
          </section>

          <section className="card stack">
            <h2>Message to her</h2>
            <textarea
              className="input"
              rows={3}
              placeholder="She reads this in her app. Keep it short and kind."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button type="button" className="btn portal-btn small" disabled={!note.trim()} onClick={addNote}>
              Send
            </button>
            <ul className="log">
              {passport.notes.map((n, i) => (
                <li key={i}>
                  <span className="small muted">
                    {shortTime(n.at)} · {n.staffName}
                  </span>
                  <span>{n.text}</span>
                </li>
              ))}
            </ul>
          </section>

          {myRequests.length > 0 && (
            <section className="card">
              <h2>Your requests</h2>
              <ul className="log">
                {myRequests.map((r) => (
                  <li key={r.id}>
                    <span className="small muted">{shortTime(r.at)}</span>
                    <span>
                      {SECTIONS.find((s) => s.id === r.section)?.label.en}: <strong>{r.status}</strong>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
