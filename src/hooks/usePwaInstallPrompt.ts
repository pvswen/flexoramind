import React from 'react';
import {
  getPwaInstallState,
  promptPwaInstall,
  registerPwaInstallPrompt,
  subscribePwaInstall,
} from '../utils/pwaInstall';

export function usePwaInstallPrompt() {
  const [state, setState] = React.useState(getPwaInstallState);

  React.useEffect(() => {
    registerPwaInstallPrompt();
    setState(getPwaInstallState());
    return subscribePwaInstall(() => setState(getPwaInstallState()));
  }, []);

  const install = React.useCallback(() => promptPwaInstall(), []);

  return {
    ...state,
    install,
  };
}
