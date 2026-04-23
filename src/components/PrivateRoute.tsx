import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useStoreSessionStore } from '../store/useStoreSessionStore';

interface PrivateRouteProps {
  children: ReactNode;
}

export function PrivateRoute({ children }: PrivateRouteProps) {
  const storeId = useStoreSessionStore((s) => s.storeId);
  if (!storeId) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}
