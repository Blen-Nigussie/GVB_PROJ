import { useEffect, useState } from 'react';
import { pick } from '../../shared/catalog';
import { COLORS, DISGUISES, disguiseInfo, secretIsValid, type DisguiseChoice, type DisguiseId } from '../disguises/registry';
import { useStore } from '../store';

interface Props {
  initial: DisguiseChoice | null;
  saveLabel: string;
  onSave: (choice: DisguiseChoice) => void;
  onPreview?: (color: string) => void;
  showPreview?: boolean;
}

export function DisguisePicker({ initial, saveLabel, onSave, onPreview, showPreview = false }: Props) {
  const { t, lang } = useStore();
  const [id, setId] = useState<DisguiseId>(initial?.id ?? 'todo');
  const [secret, setSecret] = useState(initial?.secret ?? disguiseInfo('todo').defaultSecret);
  const [color, setColor] = useState(initial?.color ?? disguiseInfo(initial?.id ?? 'todo').color);
  const info = disguiseInfo(id);
  const valid = secretIsValid(info.secretKind, secret);

  useEffect(() => {
    onPreview?.(color);
  }, [color, onPreview]);

  const choose = (next: DisguiseId) => {
    setId(next);
    const nextInfo = disguiseInfo(next);
    setColor(nextInfo.color);
    if (!secretIsValid(nextInfo.secretKind, secret)) setSecret(nextInfo.defaultSecret);
  };

  return (
    <div className="stack">
      {showPreview && (
        <div className="preview-bar" style={{ background: color }}>
          <span className="preview-icon">{info.icon}</span>
          <strong className="grow">{info.tabTitle}</strong>
          <span className="small">{t.preview}</span>
        </div>
      )}
      <div className="tiles" role="radiogroup" aria-label={t.pickLook}>
        {DISGUISES.map((d) => {
          const on = d.id === id;
          return (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`tile ${on ? 'on' : ''}`}
              style={{ borderColor: on ? color : undefined }}
              onClick={() => choose(d.id)}
            >
              <span className="tile-icon" style={{ background: on ? color : d.color }}>
                {d.icon}
              </span>
              <span className="tile-name">{pick(d.name, lang)}</span>
            </button>
          );
        })}
      </div>

      <p className="tile-hint small">{pick(info.how, lang)}</p>

      <div className="field">
        <span>{t.colorLabel}</span>
        <div className="swatches" role="radiogroup" aria-label={t.colorLabel}>
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={color === c.value}
              aria-label={c.name}
              className={`swatch ${color === c.value ? 'on' : ''}`}
              style={{ background: c.value }}
              onClick={() => setColor(c.value)}
            />
          ))}
        </div>
      </div>

      <label className="field">
        <span>{pick(info.secretLabel, lang)}</span>
        <input
          className="input"
          value={secret}
          inputMode={info.secretKind === 'word' ? 'text' : 'numeric'}
          onChange={(e) => setSecret(e.target.value)}
        />
        {!valid && <span className="small warn">{t.secretRules[info.secretKind]}</span>}
      </label>

      <button
        type="button"
        className="btn block"
        style={{ background: color }}
        disabled={!valid}
        onClick={() => onSave({ id, secret: secret.trim(), color })}
      >
        {saveLabel}
      </button>
    </div>
  );
}
