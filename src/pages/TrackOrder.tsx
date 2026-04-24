import { IonContent, IonPage, IonSpinner } from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useTranslation } from '../i18n/useTranslation';
import { Timeline } from '../components/Timeline';
import { getOrderStatus } from '../services/orderService';
import type { OrderStatus } from '../types';
import './TrackOrder.css';

export default function TrackOrder() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const [status, setStatus] = useState<OrderStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!orderId) return;
    (async () => {
      const s = await getOrderStatus(decodeURIComponent(orderId));
      if (!cancelled) setStatus(s);
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return (
    <IonPage>
      <AppHeader title={t('track.title')} defaultHref="/home" />
      <IonContent fullscreen className="track-page">
        <div className="page-pad track-page__inner">
          {!status ? (
            <div className="track-page__loading">
              <IonSpinner name="crescent" color="primary" />
              <p className="caption">{t('track.loading')}</p>
            </div>
          ) : (
            <>
              <h1 className="h1">{t('track.order', { id: status.orderId })}</h1>
              <p className="caption track-page__sub">{t('track.subMock')}</p>
              <div className="track-page__timeline card-surface">
                <Timeline steps={status.steps} />
              </div>
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}
