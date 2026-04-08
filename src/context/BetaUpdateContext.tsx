import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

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
  hasDirectDownload: boolean;
  error: string | null;
  checkedAt: number | null;
  isNativeAndroid: boolean;
  isUpdateAvailable: boolean;
  isBannerVisible: boolean;
  checkForUpdates: (options?: { silent?: boolean }) => Promise<void>;
  openUpdate: () => Promise<void>;
  dismissUpdate: () => void;
};

const DISMISSED_UPDATE_KEY = 'zenfit-beta-update-dismissed-version';
const MANIFEST_URL = (import.meta.env.VITE_MOBILE_UPDATE_MANIFEST_URL || '').trim();
const UPDATE_PAGE_URL = (import.meta.env.VITE_MOBILE_UPDATE_PAGE_URL || '').trim();
const FALLBACK_DOWNLOAD_URL = (import.meta.env.VITE_MOBILE_UPDATE_DOWNLOAD_URL || '').trim();
const CURRENT_VERSION = __APP_VERSION__;
const CURRENT_CHANNEL = __APP_UPDATE_CHANNEL__;

const BetaUpdateContext = createContext<BetaUpdateContextValue | null>(null);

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

async function openUpdateUrl(url: string) {
  if (!url) return;

  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url });
    return;
  }

  window.open(url, '_blank', 'noopener,noreferrer');
}

export function BetaUpdateProvider({ children }: { children: React.ReactNode }) {
  const hasDirectDownload = UPDATE_PAGE_URL.length > 0 || FALLBACK_DOWNLOAD_URL.length > 0;
  const isNativeAndroid = useMemo(
    () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android',
    [],
  );
  const [status, setStatus] = useState<UpdateStatus>(() => {
    if (!isNativeAndroid) return 'disabled';
    if (!MANIFEST_URL && hasDirectDownload) return 'current';
    if (!MANIFEST_URL) return 'disabled';
    return 'idle';
  });
  const [manifest, setManifest] = useState<UpdateManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(DISMISSED_UPDATE_KEY);
  });

  const isUpdateAvailable = useMemo(() => {
    if (!manifest?.version) return false;
    return compareVersions(manifest.version, CURRENT_VERSION) > 0;
  }, [manifest]);

  const isBannerVisible = useMemo(() => {
    if (!isUpdateAvailable || !manifest?.version) return false;
    if (manifest.force) return true;
    return dismissedVersion !== manifest.version;
  }, [dismissedVersion, isUpdateAvailable, manifest]);

  const checkForUpdates = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      if (!isNativeAndroid) {
        setStatus('disabled');
        return;
      }

      if (!MANIFEST_URL) {
        if (hasDirectDownload) {
          setStatus('current');
          setError(null);
          setCheckedAt(Date.now());
          return;
        }
        setStatus('disabled');
        return;
      }

      if (!silent) setStatus('checking');
      setError(null);

      try {
        const response = await fetch(MANIFEST_URL, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`Manifesto respondeu com status ${response.status}`);
        }

        const payload = (await response.json()) as UpdateManifest;
        const channel = payload.channel?.trim() || CURRENT_CHANNEL;

        if (!payload.version) {
          throw new Error('Manifesto sem campo version');
        }

        if (channel !== CURRENT_CHANNEL) {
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
            window.localStorage.removeItem(DISMISSED_UPDATE_KEY);
          }
        } else {
          setStatus('current');
        }
      } catch (caughtError) {
        setStatus('error');
        setError(caughtError instanceof Error ? caughtError.message : 'Falha ao consultar atualizacao beta');
      }
    },
    [dismissedVersion, hasDirectDownload, isNativeAndroid],
  );

  const dismissUpdate = useCallback(() => {
    if (!manifest?.version || typeof window === 'undefined') return;
    window.localStorage.setItem(DISMISSED_UPDATE_KEY, manifest.version);
    setDismissedVersion(manifest.version);
  }, [manifest]);

  const openUpdate = useCallback(async () => {
    const targetUrl = manifest?.downloadUrl || UPDATE_PAGE_URL || FALLBACK_DOWNLOAD_URL;
    if (!targetUrl) {
      setError('Nenhum link de atualizacao beta foi configurado.');
      return;
    }

    try {
      await openUpdateUrl(targetUrl);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Falha ao abrir o link de atualizacao beta');
    }
  }, [manifest]);

  useEffect(() => {
    void checkForUpdates({ silent: true });
  }, [checkForUpdates]);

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
      hasDirectDownload,
      error,
      checkedAt,
      isNativeAndroid,
      isUpdateAvailable,
      isBannerVisible,
      checkForUpdates,
      openUpdate,
      dismissUpdate,
    }),
    [checkForUpdates, checkedAt, dismissUpdate, error, hasDirectDownload, isBannerVisible, isNativeAndroid, isUpdateAvailable, manifest, openUpdate, status],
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
