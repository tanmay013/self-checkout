import { IonButton } from '@ionic/react';
import './EmptyState.css';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state__illustration" aria-hidden>
        <span />
      </div>
      <h2 className="h2">{title}</h2>
      {description ? <p className="caption empty-state__desc">{description}</p> : null}
      {actionLabel && onAction ? (
        <IonButton className="primary-btn" onClick={onAction}>
          {actionLabel}
        </IonButton>
      ) : null}
    </div>
  );
}
