import React from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { StatusBar } from '@capacitor/status-bar';
import App from './App';

if (Capacitor.isNativePlatform()) {
  if (Capacitor.getPlatform() === 'ios') {
    void Keyboard.setResizeMode({ mode: KeyboardResize.Ionic }).catch(() => undefined);
  }
  void StatusBar.hide();
}

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
