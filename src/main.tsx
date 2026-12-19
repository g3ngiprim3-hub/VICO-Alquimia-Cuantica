import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register PWA service worker cleanly in production with autoUpdate
if (typeof window !== 'undefined' && import.meta.env.PROD && 'serviceWorker' in navigator) {
  try {
    registerSW({
      immediate: true,
      onRegisterError: () => {
        // Ignore service worker registration errors on unsupported subpaths
      },
    });
  } catch {
    // Keep app booting even if SW registration fails
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<App />);
}
