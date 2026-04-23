import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonTextarea,
  useIonToast,
} from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useUserStore } from '../store/useUserStore';
import type { Address } from '../types';
import { isValidPhone, isValidPincode } from '../utils/validators';
import './Address.css';

export default function Address() {
  const navigate = useNavigate();
  const existing = useUserStore((s) => s.address);
  const setAddress = useUserStore((s) => s.setAddress);
  const [present] = useIonToast();

  const [name, setName] = useState(existing?.name ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [line1, setLine1] = useState(existing?.line1 ?? '');
  const [city, setCity] = useState(existing?.city ?? '');
  const [pincode, setPincode] = useState(existing?.pincode ?? '');

  const save = () => {
    if (!name.trim()) {
      present({ message: 'Enter name', duration: 2000, position: 'bottom', color: 'danger' });
      return;
    }
    if (!isValidPhone(phone)) {
      present({
        message: 'Phone must be 10 digits',
        duration: 2000,
        position: 'bottom',
        color: 'danger',
      });
      return;
    }
    if (!line1.trim()) {
      present({ message: 'Enter address', duration: 2000, position: 'bottom', color: 'danger' });
      return;
    }
    if (!city.trim()) {
      present({ message: 'Enter city', duration: 2000, position: 'bottom', color: 'danger' });
      return;
    }
    if (!isValidPincode(pincode)) {
      present({
        message: 'Pincode must be 6 digits',
        duration: 2000,
        position: 'bottom',
        color: 'danger',
      });
      return;
    }

    const next: Address = {
      name: name.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
    };
    setAddress(next);
    present({
      message: 'Address saved',
      duration: 2000,
      position: 'bottom',
      color: 'dark',
    });
    navigate('/checkout');
  };

  return (
    <IonPage>
      <AppHeader title="Delivery" defaultHref="/cart" />
      <IonContent fullscreen className="address-page">
        <div className="page-pad address-page__inner">
          <h1 className="h1">Where should we deliver?</h1>
          <IonList lines="none" className="address-page__form">
            <IonItem className="input-kiosk" lines="none">
              <IonLabel position="floating">Name</IonLabel>
              <IonInput value={name} onIonInput={(e) => setName(String(e.detail.value ?? ''))} />
            </IonItem>
            <IonItem className="input-kiosk" lines="none">
              <IonLabel position="floating">Phone</IonLabel>
              <IonInput
                inputmode="numeric"
                value={phone}
                onIonInput={(e) => setPhone(String(e.detail.value ?? '').replace(/\D/g, '').slice(0, 10))}
              />
            </IonItem>
            <IonItem className="input-kiosk" lines="none">
              <IonLabel position="floating">Address</IonLabel>
              <IonTextarea
                autoGrow
                value={line1}
                onIonInput={(e) => setLine1(String(e.detail.value ?? ''))}
              />
            </IonItem>
            <IonItem className="input-kiosk" lines="none">
              <IonLabel position="floating">City</IonLabel>
              <IonInput value={city} onIonInput={(e) => setCity(String(e.detail.value ?? ''))} />
            </IonItem>
            <IonItem className="input-kiosk" lines="none">
              <IonLabel position="floating">Pincode</IonLabel>
              <IonInput
                inputmode="numeric"
                value={pincode}
                onIonInput={(e) =>
                  setPincode(String(e.detail.value ?? '').replace(/\D/g, '').slice(0, 6))
                }
              />
            </IonItem>
          </IonList>

          <IonButton expand="block" className="primary-btn btn-press" onClick={save}>
            Save & Continue to Checkout
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
}
