import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { registerPwaInstallPrompt } from './utils/pwaInstall';
import { registerServiceWorker } from './utils/registerServiceWorker';
import './index.css';

registerPwaInstallPrompt();
registerServiceWorker();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
