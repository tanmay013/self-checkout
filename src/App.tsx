import { IonApp, setupIonicReact } from '@ionic/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { IdleGuard } from './components/IdleGuard';
import { LocaleHtmlLang } from './components/LocaleHtmlLang';
import { VoiceGuideAnnouncer } from './components/VoiceGuideAnnouncer';
import { PrivateRoute } from './components/PrivateRoute';
import Address from './pages/Address';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import EnterId from './pages/EnterId';
import Home from './pages/Home';
import LensSelection from './pages/LensSelection';
import Login from './pages/Login';
import Offers from './pages/Offers';
import ProductDetail from './pages/ProductDetail';
import Recommendations from './pages/Recommendations';
import Scan from './pages/Scan';
import SignIn from './pages/SignIn';
import StoreInventory from './pages/StoreInventory';
import Success from './pages/Success';
import TrackOrder from './pages/TrackOrder';
import { useStoreSessionStore } from './store/useStoreSessionStore';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import './theme/variables.css';
import './theme/global.css';

setupIonicReact({
  mode: 'ios',
  animated: true,
});

function RootRedirect() {
  const storeId = useStoreSessionStore((s) => s.storeId);
  return <Navigate to={storeId ? '/offers' : '/login'} replace />;
}

function LoginRoute() {
  const storeId = useStoreSessionStore((s) => s.storeId);
  if (storeId) {
    return <Navigate to="/offers" replace />;
  }
  return <Login />;
}

const App: React.FC = () => (
  <IonApp>
    <BrowserRouter>
      <LocaleHtmlLang />
      <VoiceGuideAnnouncer />
      <IdleGuard />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginRoute />} />

        <Route
          path="/offers"
          element={
            <PrivateRoute>
              <Offers />
            </PrivateRoute>
          }
        />
        <Route
          path="/home"
          element={
            <PrivateRoute>
              <Home />
            </PrivateRoute>
          }
        />
        <Route
          path="/scan"
          element={
            <PrivateRoute>
              <Scan />
            </PrivateRoute>
          }
        />
        <Route
          path="/enter-id"
          element={
            <PrivateRoute>
              <EnterId />
            </PrivateRoute>
          }
        />
        <Route
          path="/frames"
          element={
            <PrivateRoute>
              <StoreInventory />
            </PrivateRoute>
          }
        />
        <Route
          path="/recommendations"
          element={
            <PrivateRoute>
              <Recommendations />
            </PrivateRoute>
          }
        />
        <Route
          path="/product/:id"
          element={
            <PrivateRoute>
              <ProductDetail />
            </PrivateRoute>
          }
        />
        <Route
          path="/lens/:id"
          element={
            <PrivateRoute>
              <LensSelection />
            </PrivateRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <PrivateRoute>
              <Cart />
            </PrivateRoute>
          }
        />
        <Route
          path="/address"
          element={
            <PrivateRoute>
              <Address />
            </PrivateRoute>
          }
        />
        <Route
          path="/sign-in"
          element={
            <PrivateRoute>
              <SignIn />
            </PrivateRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <PrivateRoute>
              <Checkout />
            </PrivateRoute>
          }
        />
        <Route
          path="/success"
          element={
            <PrivateRoute>
              <Success />
            </PrivateRoute>
          }
        />
        <Route
          path="/track/:orderId"
          element={
            <PrivateRoute>
              <TrackOrder />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  </IonApp>
);

export default App;
