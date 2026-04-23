import { IonSkeletonText } from '@ionic/react';
import './SkeletonCard.css';

export function SkeletonCard() {
  return (
    <div className="skeleton-card card-surface">
      <IonSkeletonText animated style={{ width: '100%', height: '180px', borderRadius: '12px' }} />
      <div className="skeleton-card__body">
        <IonSkeletonText animated style={{ width: '80%', height: '18px' }} />
        <IonSkeletonText animated style={{ width: '40%', height: '18px' }} />
        <IonSkeletonText animated style={{ width: '50%', height: '40px', borderRadius: '12px' }} />
      </div>
    </div>
  );
}
