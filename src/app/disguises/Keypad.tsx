const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

interface Props {
  value: string;
  onChange: (value: string) => void;
  decimal?: boolean;
  max?: number;
}

export function Keypad({ value, onChange, decimal = false, max = 8 }: Props) {
  const press = (k: string) => {
    if (k === '⌫') onChange(value.slice(0, -1));
    else if (k === '.') {
      if (decimal && !value.includes('.')) onChange((value || '0') + '.');
    } else if (value.length < max) onChange(value + k);
  };

  return (
    <div className="keypad">
      {KEYS.map((k) =>
        k === '.' && !decimal ? (
          <span key={k} />
        ) : (
          <button key={k} type="button" onClick={() => press(k)}>
            {k}
          </button>
        ),
      )}
    </div>
  );
}
