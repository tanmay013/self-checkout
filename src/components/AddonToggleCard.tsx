import { IonToggle } from '@ionic/react';
import './AddonToggleCard.css';

interface AddonToggleCardProps {
  title: string;
  priceLabel: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

export function AddonToggleCard({
  title,
  priceLabel,
  checked,
  onChange,
}: AddonToggleCardProps) {
  return (
    <div className="addon-card card-surface">
      <div className="addon-card__text">
        <div className="addon-card__title">{title}</div>
        <div className="addon-card__price caption">{priceLabel}</div>
      </div>
      <IonToggle
        checked={checked}
        onIonChange={(e) => onChange(Boolean(e.detail.checked))}
        aria-label={title}
      />
    </div>
  );
}
