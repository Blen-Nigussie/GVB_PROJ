import { useState, type CSSProperties } from 'react';
import { DisguisePicker } from '../../components/DisguisePicker';
import { EheteHeader } from '../../components/EheteHeader';
import { useStore } from '../../store';

export function Settings() {
  const { t, disguise, setDisguise } = useStore();
  const [saved, setSaved] = useState(false);
  const [color, setColor] = useState<string | null>(null);

  return (
    <div className="eh" style={color ? ({ '--ehete': color } as CSSProperties) : undefined}>
      <EheteHeader title={t.settingsTitle} backTo="/ehete" />
      <main className="eh-main stack">
        <p className="muted">{t.settingsIntro}</p>
        {saved && <p className="card ok-note">✓ {t.settingsSaved}</p>}
        <DisguisePicker
          initial={disguise}
          showPreview
          onPreview={setColor}
          saveLabel={t.saveChanges}
          onSave={(choice) => {
            setDisguise(choice);
            setSaved(true);
          }}
        />
      </main>
    </div>
  );
}
