import { IonButton } from '@ionic/react';
import './NumericKeypad.css';

interface NumericKeypadProps {
  value: string;
  onChange: (next: string) => void;
  onClear: () => void;
  onBackspace: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'] as const;

export function NumericKeypad({ value, onChange, onClear, onBackspace }: NumericKeypadProps) {
  return (
    <div className="numeric-keypad">
      <div className="numeric-keypad__display" aria-live="polite">
        {value.length ? value : <span className="caption">Enter product ID</span>}
      </div>
      <div className="numeric-keypad__grid">
        {KEYS.map((k, idx) => {
          if (k === '') {
            return <div key={`empty-${idx}`} />;
          }
          if (k === 'back') {
            return (
              <IonButton
                key="back"
                className="numeric-keypad__key secondary-btn"
                onClick={onBackspace}
              >
                ⌫
              </IonButton>
            );
          }
          return (
            <IonButton
              key={k}
              className="numeric-keypad__key primary-btn"
              onClick={() => onChange(value + k)}
            >
              {k}
            </IonButton>
          );
        })}
      </div>
      <IonButton expand="block" className="secondary-btn" onClick={onClear}>
        Clear
      </IonButton>
    </div>
  );
}
