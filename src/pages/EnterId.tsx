import { IonButton, IonContent, IonPage, useIonToast } from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { NumericKeypad } from '../components/NumericKeypad';
import { getProductById } from '../services/productService';
import './EnterId.css';

export default function EnterId() {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [present] = useIonToast();

  const onContinue = async () => {
    const id = value.trim();
    if (!id) {
      present({
        message: 'Enter a product ID',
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
        message: 'Product not found',
        duration: 2000,
        position: 'bottom',
        color: 'danger',
      });
    }
  };

  return (
    <IonPage>
      <AppHeader title="Enter Product ID" defaultHref="/home" />
      <IonContent fullscreen className="enter-id-page">
        <div className="page-pad enter-id-page__inner">
          <NumericKeypad
            value={value}
            onChange={setValue}
            onClear={() => setValue('')}
            onBackspace={() => setValue((v) => v.slice(0, -1))}
          />
          <IonButton expand="block" className="primary-btn btn-press" onClick={onContinue}>
            Continue
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
}
