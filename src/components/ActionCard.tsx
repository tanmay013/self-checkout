import { IonIcon } from '@ionic/react';
import './ActionCard.css';

interface ActionCardProps {
  label: string;
  icon: string;
  onClick: () => void;
  badgeCount?: number;
}

export function ActionCard({ label, icon, onClick, badgeCount }: ActionCardProps) {
  return (
    <button type="button" className="action-card card-surface btn-press" onClick={onClick}>
      <span className="action-card__accent" aria-hidden />
      <IonIcon icon={icon} className="action-card__icon" />
      <span className="action-card__label">{label}</span>
      {typeof badgeCount === 'number' && badgeCount > 0 ? (
        <span className="action-card__badge">{badgeCount > 99 ? '99+' : badgeCount}</span>
      ) : null}
    </button>
  );
}
