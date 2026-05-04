const GOOGLE_TRANSLATE_API_KEY = import.meta.env.VITE_GOOGLE_TRANSLATE_API_KEY?.trim() || '';
const GOOGLE_TRANSLATE_ENDPOINT = 'https://translation.googleapis.com/language/translate/v2';
const GOOGLE_TRANSLATE_ANDROID_PACKAGE = import.meta.env.VITE_GOOGLE_TRANSLATE_ANDROID_PACKAGE?.trim() || '';
const GOOGLE_TRANSLATE_ANDROID_SHA1 = (import.meta.env.VITE_GOOGLE_TRANSLATE_ANDROID_SHA1?.trim() || '')
  .replace(/:/g, '')
  .toUpperCase();

const translationCache = new Map<string, string>();
const pendingTranslations = new Map<string, Promise<string>>();

let hasWarnedAboutMissingTranslateKey = false;
let hasWarnedAboutAndroidIdentity = false;

// ── PERSISTENT CACHE HELPERS ────────────────────────────────────────────────
const CACHE_KEY_PREFIX = 'flexoramind_translation_v1:';

const getPersistentCache = (key: string): string | null => {
  try {
    return localStorage.getItem(CACHE_KEY_PREFIX + key);
  } catch {
    return null;
  }
};

const setPersistentCache = (key: string, value: string) => {
  try {
    localStorage.setItem(CACHE_KEY_PREFIX + key, value);
  } catch {
    // Ignore quota/private mode errors
  }
};

const normalizeTranslationQuery = (value: string): string => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

const decodeHtmlEntities = (value: string): string => {
  if (typeof document === 'undefined') {
    return value
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');
  }

  const textarea = document.createElement('textarea');
  textarea.innerHTML = value;
  return textarea.value;
};

const ptTranslationCache = new Map<string, string>();
const ptPendingTranslations = new Map<string, Promise<string>>();

export const translateToPortuguese = async (text: string): Promise<string> => {
  const trimmed = text.trim();
  if (!trimmed) return '';
  
  // Free Mode: Always return trimmed text without calling Google API
  const cacheKey = 'pt:' + trimmed.slice(0, 100);
  const persistent = getPersistentCache(cacheKey);
  if (persistent) return persistent;
  
  return trimmed;
};

export const translatePortugueseQueryToEnglish = async (query: string): Promise<string> => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return '';

  // Free Mode: Always return trimmed query without calling Google API
  const cacheKey = 'en:' + normalizeTranslationQuery(trimmedQuery);
  const persistent = getPersistentCache(cacheKey);
  if (persistent) return persistent;

  return trimmedQuery;
};

