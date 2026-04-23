import { IonRadio } from '@ionic/react';
import './LensOptionCard.css';

interface LensOptionCardProps {
  title: string;
  subtitle?: string;
  priceLabel: string;
  selected: boolean;
  onSelect: () => void;
  radioValue: string;
}

export function LensOptionCard({
  title,
  subtitle,
  priceLabel,
  selected,
  onSelect,
  radioValue,
}: LensOptionCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      className={`lens-option btn-press ${selected ? 'lens-option--selected' : ''}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="lens-option__row">
        <IonRadio value={radioValue} />
        <div className="lens-option__text">
          <div className="lens-option__title">{title}</div>
          {subtitle ? <div className="lens-option__sub caption">{subtitle}</div> : null}
        </div>
        <div className="lens-option__price">{priceLabel}</div>
      </div>
    </div>
  );
}
