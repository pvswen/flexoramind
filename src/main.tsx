import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { configureDiagnostics, registerDiagnostics } from './services/diagnostics';
import { app, auth } from './firebase';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { registerPwaInstallPrompt } from './utils/pwaInstall';
import { registerServiceWorker } from './utils/registerServiceWorker';
import '@fontsource/atkinson-hyperlegible-next/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-600.css';
import '@fontsource/atkinson-hyperlegible-next/latin-700.css';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import './index.css';

registerPwaInstallPrompt();
configureDiagnostics(async diagnostic => {
  if (auth.currentUser) await httpsCallable(getFunctions(app), 'reportClientError')(diagnostic);
});
registerDiagnostics();
registerServiceWorker();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
