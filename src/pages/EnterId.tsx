import { IonButton, IonContent, IonPage, useIonToast } from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useTranslation } from '../i18n/useTranslation';
import { NumericKeypad } from '../components/NumericKeypad';
import { getProductById } from '../services/productService';
import './EnterId.css';

export default function EnterId() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [value, setValue] = useState('');
  const [present] = useIonToast();

  const onContinue = async () => {
    const id = value.trim();
    if (!id) {
      present({
        message: t('enterId.enterPid'),
        duration: 2000,
        position: 'bottom',
        color: 'medium',
      });
      return;
    }
    try {
      await getProductById(id);
      navigate(`/product/${encodeURIComponent(id)}`);
    } catch {
      present({
        message: t('enterId.notFound'),
        duration: 2000,
        position: 'bottom',
        color: 'danger',
      });
    }
  };

  return (
    <IonPage>
      <AppHeader title={t('enterId.title')} defaultHref="/home" />
      <IonContent fullscreen className="enter-id-page">
        <div className="page-pad enter-id-page__inner">
          <NumericKeypad
            value={value}
            onChange={setValue}
            onClear={() => setValue('')}
            onBackspace={() => setValue((v) => v.slice(0, -1))}
          />
          <IonButton expand="block" className="primary-btn btn-press" onClick={onContinue}>
            {t('enterId.continue')}
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
}
