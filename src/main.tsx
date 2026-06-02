import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Register Progressive Web App Service Worker for Mobile offline capabilities
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => console.log('Katia PWA: Service Worker registered successfully', reg.scope))
      .catch((err) => console.error('Katia PWA: Service Worker registration failed', err));
  });
} else if ('serviceWorker' in navigator) {
  // Register in dev mode as well so the user can see it in development
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => console.log('Katia PWA: Service Worker registered in Development', reg.scope))
      .catch((err) => console.error('Katia PWA: Service Worker registration failed', err));
  });
}
