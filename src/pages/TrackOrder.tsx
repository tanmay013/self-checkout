import { IonContent, IonPage, IonSpinner } from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { Timeline } from '../components/Timeline';
import { getOrderStatus } from '../services/orderService';
import type { OrderStatus } from '../types';
import './TrackOrder.css';

export default function TrackOrder() {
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
      <AppHeader title="Track Order" defaultHref="/home" />
      <IonContent fullscreen className="track-page">
        <div className="page-pad track-page__inner">
          {!status ? (
            <div className="track-page__loading">
              <IonSpinner name="crescent" color="primary" />
              <p className="caption">Fetching order timeline…</p>
            </div>
          ) : (
            <>
              <h1 className="h1">Order {status.orderId}</h1>
              <p className="caption track-page__sub">
                Current status is mocked as <span className="track-page__em">Lens Cutting</span>.
              </p>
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
