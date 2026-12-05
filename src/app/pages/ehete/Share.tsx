import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { suggestAccess } from '../../../shared/ai/storyDraft';
import { api } from '../../../shared/api';
import { useOwnStory } from '../../../shared/api/live';
import { SECTIONS, SERVICES, pick } from '../../../shared/catalog';
import type { AccessMatrix, ContactPrefs, Passport, SectionId, ServiceId } from '../../../shared/types';
import { EheteHeader } from '../../components/EheteHeader';
import { useStore } from '../../store';
import { Steps } from './Story';

export function Share() {
  const { sharedStory } = useStore();
  const { data: existing, loading } = useOwnStory(sharedStory?.code);

  if (sharedStory && loading) return null;
  return <ShareForm key={existing?.code ?? 'new'} existing={existing && !existing.closed ? existing : undefined} />;
}

function ShareForm({ existing }: { existing?: Passport }) {
  const store = useStore();
  const { t, lang, story, priority, setSharedStory, setAccess: keepAccess, setContact: keepContact } = store;
  const navigate = useNavigate();
  const editing = !!existing;
  const sections = existing ? existing.sections : story;

  const [access, setAccess] = useState<AccessMatrix>(() => (existing ? clone(existing.access) : (store.access ?? suggestAccess())));
  const [contact, setContact] = useState<ContactPrefs>(() => (existing ? existing.contact : store.contact));
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!sections) return <Navigate to="/ehete/story" replace />;

  const toggle = (service: ServiceId, section: SectionId) => {
    const has = access[service].includes(section);
    setAccess({
      ...access,
      [service]: has ? access[service].filter((s) => s !== section) : [...access[service], section],
    });
  };

  const save = async () => {
    setSaving(true);
    setFailed(false);
    try {
      if (existing) {
        await api.setAccess(existing.code, access, contact);
      } else {
        keepAccess(access);
        keepContact(contact);
        setSharedStory(await api.createStory({ language: lang, priority, sections, access, contact }));
      }
      navigate('/ehete/code');
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <div className="eh">
      <EheteHeader title={t.shareTitle} backTo={editing ? '/ehete/code' : '/ehete/story'} />
      {!editing && <Steps at={2} />}
      <main className="eh-main stack">
        <p className="muted">{t.shareIntro}</p>

        <div className="grid-wrap">
          <table className="consent">
            <thead>
              <tr>
                <th />
                {SERVICES.map((s) => (
                  <th key={s.id} scope="col">
                    {pick(s.short, lang)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SECTIONS.map((sec) => {
                const empty = !sections[sec.id]?.trim();
                return (
                  <tr key={sec.id} className={empty ? 'empty' : ''}>
                    <th scope="row">{pick(sec.label, lang)}</th>
                    {SERVICES.map((svc) => (
                      <td key={svc.id}>
                        <input
                          type="checkbox"
                          aria-label={`${pick(svc.label, lang)}: ${pick(sec.label, lang)}`}
                          checked={access[svc.id].includes(sec.id)}
                          disabled={empty}
                          onChange={() => toggle(svc.id, sec.id)}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <fieldset className="card stack">
          <legend>{t.contactTitle}</legend>
          <label className="radio">
            <input type="radio" checked={contact.mode === 'none'} onChange={() => setContact({ mode: 'none' })} />
            {t.contactNone}
          </label>
          <label className="radio">
            <input
              type="radio"
              checked={contact.mode === 'call'}
              onChange={() => setContact({ mode: 'call', time: 'morning', cover: 'clinic' })}
            />
            {t.contactCall}
          </label>

          {contact.mode === 'call' && (
            <>
              <div className="field">
                <span>{t.bestTime}</span>
                <div className="seg">
                  {(['morning', 'afternoon', 'evening'] as const).map((time) => (
                    <button
                      key={time}
                      type="button"
                      aria-pressed={contact.time === time}
                      onClick={() => setContact({ ...contact, time })}
                    >
                      {t[time]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <span>{t.coverTitle}</span>
                <div className="seg">
                  {(['clinic', 'school', 'equb'] as const).map((cover) => (
                    <button
                      key={cover}
                      type="button"
                      aria-pressed={contact.cover === cover}
                      onClick={() => setContact({ ...contact, cover })}
                    >
                      {{ clinic: t.coverClinic, school: t.coverSchool, equb: t.coverEqub }[cover]}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </fieldset>

        {failed && <p className="warn">{t.saveFailed}</p>}
        <button type="button" className="btn eh-btn block" disabled={saving} onClick={save}>
          {saving ? '…' : editing ? t.saveChanges : `${t.createCode} →`}
        </button>
      </main>
    </div>
  );
}

const clone = (a: AccessMatrix): AccessMatrix =>
  Object.fromEntries(Object.entries(a).map(([k, v]) => [k, [...v]])) as AccessMatrix;
