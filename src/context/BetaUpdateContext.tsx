import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';

type UpdateManifest = {
  version: string;
  channel?: string;
  downloadUrl?: string;
  title?: string;
  summary?: string;
  notes?: string[];
  force?: boolean;
  publishedAt?: string;
};

type UpdateStatus = 'disabled' | 'idle' | 'checking' | 'current' | 'available' | 'error';

type BetaUpdateContextValue = {
  status: UpdateStatus;
  manifest: UpdateManifest | null;
  currentVersion: string;
  channel: string;
  error: string | null;
  checkedAt: number | null;
  isNativeAndroid: boolean;
  isUpdateAvailable: boolean;
  isBannerVisible: boolean;
  checkForUpdates: (options?: { silent?: boolean }) => Promise<void>;
  openUpdate: () => Promise<void>;
  dismissUpdate: () => void;
};

const DISMISSED_UPDATE_KEY = 'flexoramind-beta-update-dismissed-version';
const LEGACY_DISMISSED_UPDATE_KEY = 'zenfit-beta-update-dismissed-version';
const MANIFEST_URL = (import.meta.env.VITE_MOBILE_UPDATE_MANIFEST_URL || '').trim();
const CURRENT_VERSION = __APP_VERSION__;
const CURRENT_CHANNEL = __APP_UPDATE_CHANNEL__;

const BetaUpdateContext = createContext<BetaUpdateContextValue | null>(null);

function readDismissedVersionFromStorage() {
  if (typeof window === 'undefined') return null;
  const currentValue = window.localStorage.getItem(DISMISSED_UPDATE_KEY);
  if (currentValue !== null) return currentValue;
  const legacyValue = window.localStorage.getItem(LEGACY_DISMISSED_UPDATE_KEY);
  if (legacyValue !== null) {
    try {
      window.localStorage.setItem(DISMISSED_UPDATE_KEY, legacyValue);
    } catch {}
  }
  return legacyValue;
}

function writeDismissedVersionToStorage(version: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DISMISSED_UPDATE_KEY, version);
    window.localStorage.setItem(LEGACY_DISMISSED_UPDATE_KEY, version);
  } catch {}
}

function clearDismissedVersionFromStorage() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DISMISSED_UPDATE_KEY);
    window.localStorage.removeItem(LEGACY_DISMISSED_UPDATE_KEY);
  } catch {}
}

function normalizeToken(token: string) {
  if (/^\d+$/.test(token)) return Number(token);
  return token.toLowerCase();
}

function compareToken(a: number | string, b: number | string) {
  if (typeof a === 'number' && typeof b === 'number') return a === b ? 0 : a > b ? 1 : -1;
  if (typeof a === 'number') return 1;
  if (typeof b === 'number') return -1;
  return a === b ? 0 : a > b ? 1 : -1;
}

function compareVersions(left: string, right: string) {
  const [leftCore, leftPre = ''] = left.replace(/^v/i, '').split('-', 2);
  const [rightCore, rightPre = ''] = right.replace(/^v/i, '').split('-', 2);

  const leftCoreParts = leftCore.split('.').map((part) => Number(part) || 0);
  const rightCoreParts = rightCore.split('.').map((part) => Number(part) || 0);
  const maxCoreLength = Math.max(leftCoreParts.length, rightCoreParts.length);

  for (let index = 0; index < maxCoreLength; index += 1) {
    const result = compareToken(leftCoreParts[index] ?? 0, rightCoreParts[index] ?? 0);
    if (result !== 0) return result;
  }

  if (!leftPre && !rightPre) return 0;
  if (!leftPre) return 1;
  if (!rightPre) return -1;

  const leftPreParts = leftPre.split('.').map(normalizeToken);
  const rightPreParts = rightPre.split('.').map(normalizeToken);
  const maxPreLength = Math.max(leftPreParts.length, rightPreParts.length);

  for (let index = 0; index < maxPreLength; index += 1) {
    const leftToken = leftPreParts[index];
    const rightToken = rightPreParts[index];
    if (leftToken === undefined) return -1;
    if (rightToken === undefined) return 1;
    const result = compareToken(leftToken, rightToken);
    if (result !== 0) return result;
  }

  return 0;
}

function normalizeChannel(value?: string | null) {
  return (value || '').trim().toLowerCase();
}

function isCompatibleChannel(manifestChannel?: string | null) {
  const normalizedManifestChannel = normalizeChannel(manifestChannel);
  const normalizedCurrentChannel = normalizeChannel(CURRENT_CHANNEL);

  if (!normalizedManifestChannel || !normalizedCurrentChannel) return true;
  return normalizedManifestChannel === normalizedCurrentChannel;
}

function buildVersionedUrl(url: string, options?: { version?: string; publishedAt?: string; bustCache?: boolean }) {
  if (!url) return '';

  const safeBase = typeof window !== 'undefined' ? window.location.href : 'https://flexoramind.app/';
  const parsedUrl = new URL(url, safeBase);

  if (options?.version) {
    parsedUrl.searchParams.set('v', options.version);
  }

  if (options?.publishedAt) {
    parsedUrl.searchParams.set('publishedAt', options.publishedAt);
  }

  if (options?.bustCache) {
    parsedUrl.searchParams.set('t', `${Date.now()}`);
  }

  return parsedUrl.toString();
}

function runWhenIdle(task: () => void, timeout = 1800) {
  if (typeof window === 'undefined') return () => undefined;
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  if (typeof w.requestIdleCallback === 'function') {
    const idleId = w.requestIdleCallback(() => task(), { timeout });
    return () => w.cancelIdleCallback?.(idleId);
  }

  const timeoutId = window.setTimeout(task, 350);
  return () => window.clearTimeout(timeoutId);
}

async function openUpdateUrl(url: string) {
  if (!url) return;

  if (Capacitor.isNativePlatform()) {
    const { Browser } = await import('@capacitor/browser');
    await Browser.open({ url });
    return;
  }

  window.open(url, '_blank', 'noopener,noreferrer');
}

export function BetaUpdateProvider({ children }: { children: React.ReactNode }) {
  const isNativeAndroid = useMemo(
    () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android',
    [],
  );
  const [status, setStatus] = useState<UpdateStatus>(() => {
    if (!isNativeAndroid) return 'disabled';
    if (!MANIFEST_URL) return 'disabled';
    return 'idle';
  });
  const [manifest, setManifest] = useState<UpdateManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(() => {
    return readDismissedVersionFromStorage();
  });

  const isUpdateAvailable = useMemo(() => {
    if (!manifest?.version) return false;
    return compareVersions(manifest.version, CURRENT_VERSION) > 0;
  }, [manifest]);

  const isBannerVisible = useMemo(() => {
    // Only show banner when the update check explicitly resolved to 'available'
    if (status !== 'available') return false;
    if (!isUpdateAvailable || !manifest?.version) return false;
    if (manifest.force) return true;
    return dismissedVersion !== manifest.version;
  }, [dismissedVersion, isUpdateAvailable, manifest, status]);

  const checkForUpdates = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      if (!isNativeAndroid) {
        setStatus('disabled');
        return;
      }

      if (!MANIFEST_URL) {
        setStatus('disabled');
        return;
      }

      if (!silent) setStatus('checking');
      setError(null);

      try {
        const response = await fetch(
          buildVersionedUrl(MANIFEST_URL, {
            version: CURRENT_VERSION,
            bustCache: true,
          }),
          { cache: 'no-store' },
        );
        if (!response.ok) {
          throw new Error(`Manifesto respondeu com status ${response.status}`);
        }

        const payload = (await response.json()) as UpdateManifest;

        if (!payload.version) {
          throw new Error('Manifesto sem campo version');
        }

        if (!isCompatibleChannel(payload.channel)) {
          setManifest(null);
          setStatus('current');
          setCheckedAt(Date.now());
          return;
        }

        setManifest(payload);
        setCheckedAt(Date.now());

        if (compareVersions(payload.version, CURRENT_VERSION) > 0) {
          setStatus('available');
          if (payload.version !== dismissedVersion) {
            setDismissedVersion((current) => (current === payload.version ? current : null));
            clearDismissedVersionFromStorage();
          }
        } else {
          // User is on the current (or newer) version — clean up any stale dismiss record
          clearDismissedVersionFromStorage();
          setStatus('current');
        }
      } catch (caughtError) {
        setStatus('error');
        setError(caughtError instanceof Error ? caughtError.message : 'Falha ao consultar atualizacao beta');
      }
    },
    [dismissedVersion, isNativeAndroid],
  );

  const dismissUpdate = useCallback(() => {
    if (!manifest?.version || typeof window === 'undefined') return;
    writeDismissedVersionToStorage(manifest.version);
    setDismissedVersion(manifest.version);
  }, [manifest]);

  const openUpdate = useCallback(async () => {
    const targetUrl = buildVersionedUrl(manifest?.downloadUrl || '', {
      version: manifest?.version,
      publishedAt: manifest?.publishedAt,
      bustCache: true,
    });
    if (!targetUrl) {
      setError('Nenhum link de download encontrado no manifesto de atualização.');
      return;
    }

    try {
      await openUpdateUrl(targetUrl);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Falha ao abrir o link de atualizacao beta');
    }
  }, [manifest]);

  useEffect(() => {
    if (!isNativeAndroid || !MANIFEST_URL) return;

    const cancelIdle = runWhenIdle(() => {
      void checkForUpdates({ silent: true });
    });
    return cancelIdle;
  }, [checkForUpdates, isNativeAndroid]);

  useEffect(() => {
    if (!isNativeAndroid || typeof document === 'undefined') return;

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdates({ silent: true });
      }
    };

    const handleFocus = () => {
      void checkForUpdates({ silent: true });
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [checkForUpdates, isNativeAndroid]);

  const value = useMemo<BetaUpdateContextValue>(
    () => ({
      status,
      manifest,
      currentVersion: CURRENT_VERSION,
      channel: CURRENT_CHANNEL,
      error,
      checkedAt,
      isNativeAndroid,
      isUpdateAvailable,
      isBannerVisible,
      checkForUpdates,
      openUpdate,
      dismissUpdate,
    }),
    [checkForUpdates, checkedAt, dismissUpdate, error, isBannerVisible, isNativeAndroid, isUpdateAvailable, manifest, openUpdate, status],
  );

  return <BetaUpdateContext.Provider value={value}>{children}</BetaUpdateContext.Provider>;
}

export function useBetaUpdate() {
  const context = useContext(BetaUpdateContext);
  if (!context) {
    throw new Error('useBetaUpdate must be used inside BetaUpdateProvider');
  }
  return context;
}
