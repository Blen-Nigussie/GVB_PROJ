import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../shared/api';
import { useOwnStory } from '../../../shared/api/live';
import { sectionLabel, serviceLabel } from '../../../shared/catalog';
import { joinList, mmss, shortTime } from '../../../shared/lib/format';
import { QR_LIFETIME_SECONDS } from '../../config';
import { EheteHeader } from '../../components/EheteHeader';
import { HowItWorks } from '../../components/HowItWorks';
import { useStore } from '../../store';

export const qrPayload = (code: string, pin: string, expiresAt: number) => `TIO|${code}|${pin}|${expiresAt}`;

export function MyCode() {
  const { t, lang, sharedStory, setSharedStory } = useStore();
  const { data: shared, loading } = useOwnStory(sharedStory?.code);
  const [expiresAt, setExpiresAt] = useState(() => Date.now() + QR_LIFETIME_SECONDS * 1000);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (sharedStory && loading) {
    return (
      <div className="eh">
        <EheteHeader title={t.codeTitle} backTo="/ehete" />
        <main className="eh-main">
          <p className="muted">{t.loading}</p>
        </main>
      </div>
    );
  }

  if (!shared || !sharedStory) {
    return (
      <div className="eh">
        <EheteHeader title={t.codeTitle} backTo="/ehete" />
        <main className="eh-main stack">
          <p className="muted">{t.noCode}</p>
          <HowItWorks />
          <Link to="/ehete/story" className="btn eh-btn block">
            {t.tellOnceGo}
          </Link>
        </main>
      </div>
    );
  }

  const left = Math.max(0, Math.round((expiresAt - now) / 1000));
  const pending = shared.requests.filter((r) => r.status === 'pending');
  const answered = shared.requests.filter((r) => r.status !== 'pending');

  const pin = sharedStory.pin;

  const stop = async () => {
    if (!window.confirm(t.closeConfirm)) return;
    await api.closeStory(shared.code);
    setSharedStory(null);
  };

  return (
    <div className="eh">
      <EheteHeader title={t.codeTitle} backTo="/ehete" />
      <main className="eh-main stack">
        {shared.closed ? (
          <p className="card">{t.closed}</p>
        ) : (
          <section className="card my-code">
            <p className="small">{t.showThis}</p>
            <div className={`qr ${left === 0 ? 'expired' : ''}`}>
              <QRCodeSVG value={qrPayload(shared.code, pin, expiresAt)} size={180} />
            </div>
            <div className="code-row">
              <div>
                <span>{t.code}</span>
                <strong>{shared.code}</strong>
              </div>
              <div>
                <span>{t.pin}</span>
                <strong>{pin}</strong>
              </div>
            </div>
            <div className="spread">
              <span className={left < 60 ? 'warn' : 'muted'}>
                {left ? `${t.expiresIn} ${mmss(left)}` : t.expired}
              </span>
              <button
                type="button"
                className="btn ghost small"
                onClick={() => setExpiresAt(Date.now() + QR_LIFETIME_SECONDS * 1000)}
              >
                ↻ {t.newCode}
              </button>
            </div>
          </section>
        )}

        {pending.length > 0 && (
          <section className="card attention">
            <h3>{t.requestsTitle}</h3>
            {pending.map((r) => (
              <div key={r.id} className="request">
                <p>
                  <strong>{r.staffName}</strong> ({serviceLabel(r.service, lang)}) →{' '}
                  <strong>{sectionLabel(r.section, lang)}</strong>
                  <br />
                  <span className="muted small">
                    {t.reason}: “{r.reason}”
                  </span>
                </p>
                <div className="row">
                  <button type="button" className="btn ghost small" onClick={() => void api.answerRequest(shared.code, r.id, false)}>
                    {t.deny}
                  </button>
                  <button type="button" className="btn eh-btn small" onClick={() => void api.answerRequest(shared.code, r.id, true)}>
                    {t.allow}
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        <section className="card">
          <h3>👁 {t.accessLog}</h3>
          {shared.log.length === 0 && <p className="muted">{t.noOpens}</p>}
          <ul className="log">
            {shared.log.map((e, i) => (
              <li key={i}>
                <span className="muted small">{shortTime(e.at, lang)}</span>
                <span>
                  <strong>{e.staffName}</strong>, {e.place} — {t.opened}. {t.sawParts}:{' '}
                  {joinList(e.sections.map((s) => sectionLabel(s, lang)), lang) || '—'}
                </span>
              </li>
            ))}
            {answered.map((r) => (
              <li key={r.id}>
                <span className="muted small">{shortTime(r.at, lang)}</span>
                <span>
                  {r.staffName} → {sectionLabel(r.section, lang)}: {r.status === 'allowed' ? t.allowed : t.denied}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {shared.notes.length > 0 && (
          <section className="card">
            <h3>💬 {t.notesTitle}</h3>
            <ul className="log">
              {shared.notes.map((n, i) => (
                <li key={i}>
                  <span className="muted small">{shortTime(n.at, lang)}</span>
                  <span>
                    <strong>{n.staffName}</strong>: {n.text}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!shared.closed && (
          <div className="stack">
            <Link to="/ehete/share" className="btn ghost block">
              {t.editAccess}
            </Link>
            <button type="button" className="btn ghost block danger-text" onClick={stop}>
              {t.stopSharing}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
