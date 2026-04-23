import { useIonToast } from '@ionic/react';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useCustomerSignInStore } from '../store/useCustomerSignInStore';
import { useIdleStore } from '../store/useIdleStore';
import { useStoreSessionStore } from '../store/useStoreSessionStore';

const IDLE_MS = 90_000;

export function IdleGuard() {
  const navigate = useNavigate();
  const touch = useIdleStore((s) => s.touch);
  const clearCart = useCartStore((s) => s.clearCart);
  const storeId = useStoreSessionStore((s) => s.storeId);
  const timer = useRef<number | undefined>(undefined);
  const [present] = useIonToast();

  useEffect(() => {
    const onActivity = () => touch();
    window.addEventListener('pointerdown', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity);
    return () => {
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('keydown', onActivity);
    };
  }, [touch]);

  useEffect(() => {
    if (!storeId) return;

    const tick = () => {
      const last = useIdleStore.getState().lastInteractionAt;
      if (Date.now() - last >= IDLE_MS) {
        clearCart();
        useCustomerSignInStore.getState().clearSignedIn();
        useIdleStore.getState().reset();
        present({
          message: 'Session reset after inactivity',
          duration: 2000,
          position: 'bottom',
          color: 'medium',
        });
        navigate('/offers', { replace: true });
      }
    };

    timer.current = window.setInterval(tick, 1000);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [clearCart, navigate, present, storeId]);

  return null;
}
