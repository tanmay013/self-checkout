import {
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { chevronBackOutline } from 'ionicons/icons';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../i18n/useTranslation';
import './AppHeader.css';

interface AppHeaderProps {
  title: string;
  defaultHref?: string;
  endSlot?: ReactNode;
}

export function AppHeader({ title, defaultHref, endSlot }: AppHeaderProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <IonHeader className="app-header ion-no-border">
      <IonToolbar>
        {defaultHref ? (
          <IonButtons slot="start">
            <IonButton
              fill="clear"
              aria-label={t('appHeader.backAria')}
              className="app-header__back"
              onClick={() => navigate(defaultHref)}
            >
              <IonIcon icon={chevronBackOutline} />
            </IonButton>
          </IonButtons>
        ) : null}
        <IonTitle className="h2 app-header__title">{title}</IonTitle>
        {endSlot ? <IonButtons slot="end">{endSlot}</IonButtons> : null}
      </IonToolbar>
    </IonHeader>
  );
}
