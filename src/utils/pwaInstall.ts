export type PwaInstallOutcome = 'accepted' | 'dismissed';

type BeforeInstallPromptEvent = Event & {
  readonly platforms?: string[];
  readonly userChoice: Promise<{ outcome: PwaInstallOutcome; platform: string }>;
  prompt: () => Promise<void>;
};

export type PwaInstallState = {
  isStandalone: boolean;
  isNativeApp: boolean;
  isWebsite: boolean;
  isPromptReady: boolean;
  isIos: boolean;
  installed: boolean;
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installed = false;
let registered = false;
const subscribers = new Set<() => void>();

function isIosBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const platform = window.navigator.platform?.toLowerCase() || '';
  return /iphone|ipad|ipod/.test(ua) || (platform === 'macintel' && window.navigator.maxTouchPoints > 1);
}

function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.startsWith('android-app://')
  );
}

function isNativeAppRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const capacitor = (window as any).Capacitor;
  return (
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'ionic:' ||
    Boolean(capacitor?.isNativePlatform?.())
  );
}

function notifySubscribers() {
  subscribers.forEach((listener) => listener());
}

export function getPwaInstallState(): PwaInstallState {
  const isStandalone = isStandaloneDisplay();
  const isNativeApp = isNativeAppRuntime();
  return {
    isStandalone,
    isNativeApp,
    isWebsite: !isStandalone && !isNativeApp,
    isPromptReady: Boolean(deferredPrompt),
    isIos: isIosBrowser(),
    installed,
  };
}

export function subscribePwaInstall(listener: () => void): () => void {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
}

export function registerPwaInstallPrompt() {
  if (registered || typeof window === 'undefined') return;
  registered = true;

  window.addEventListener('beforeinstallprompt', ((event: BeforeInstallPromptEvent) => {
    event.preventDefault();
    deferredPrompt = event;
    notifySubscribers();
  }) as EventListener);

  window.addEventListener('appinstalled', () => {
    installed = true;
    deferredPrompt = null;
    notifySubscribers();
  });

  window.addEventListener('visibilitychange', notifySubscribers);

  ['standalone', 'fullscreen', 'minimal-ui'].forEach((mode) => {
    const media = window.matchMedia(`(display-mode: ${mode})`);
    const mediaWithLegacy = media as MediaQueryList & { addListener?: (listener: () => void) => void };
    if (typeof mediaWithLegacy.addEventListener === 'function') {
      mediaWithLegacy.addEventListener('change', notifySubscribers);
    } else {
      mediaWithLegacy.addListener?.(notifySubscribers);
    }
  });
}

export async function promptPwaInstall(): Promise<
  | { type: 'prompted'; outcome: PwaInstallOutcome }
  | { type: 'manual' }
  | { type: 'hidden' }
> {
  const state = getPwaInstallState();
  if (!state.isWebsite) return { type: 'hidden' };

  if (!deferredPrompt) return { type: 'manual' };

  const prompt = deferredPrompt;
  deferredPrompt = null;
  notifySubscribers();

  await prompt.prompt();
  const choice = await prompt.userChoice;
  if (choice.outcome === 'accepted') installed = true;
  notifySubscribers();

  return { type: 'prompted', outcome: choice.outcome };
}
