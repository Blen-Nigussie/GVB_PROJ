import { useState, type CSSProperties } from 'react';
import { DisguisePicker } from '../../components/DisguisePicker';
import { LangToggle } from '../../components/LangToggle';
import { useStore } from '../../store';

export function Setup() {
  const { t, setDisguise } = useStore();
  const [color, setColor] = useState<string | null>(null);

  return (
    <div className="setup" style={color ? ({ '--brand': color } as CSSProperties) : undefined}>
      <header className="setup-header">
        <strong>{t.setupTitle}</strong>
        <LangToggle />
      </header>
      <main className="eh-main stack">
        <p className="muted">{t.setupIntro}</p>
        <DisguisePicker initial={null} saveLabel={t.start} onSave={setDisguise} onPreview={setColor} />
      </main>
    </div>
  );
}
