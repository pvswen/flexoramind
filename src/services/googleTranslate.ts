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
  if (!GOOGLE_TRANSLATE_API_KEY || !GOOGLE_TRANSLATE_ANDROID_PACKAGE || !GOOGLE_TRANSLATE_ANDROID_SHA1) {
    return trimmed;
  }

  const cacheKey = trimmed.slice(0, 120);
  if (ptTranslationCache.has(cacheKey)) return ptTranslationCache.get(cacheKey)!;
  if (ptPendingTranslations.has(cacheKey)) return ptPendingTranslations.get(cacheKey)!;

  const req = (async () => {
    try {
      const response = await fetch(GOOGLE_TRANSLATE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GOOGLE_TRANSLATE_API_KEY,
          'X-Android-Package': GOOGLE_TRANSLATE_ANDROID_PACKAGE,
          'X-Android-Cert': GOOGLE_TRANSLATE_ANDROID_SHA1,
        },
        body: JSON.stringify({ q: trimmed, source: 'en', target: 'pt', format: 'text' }),
      });
      if (!response.ok) return trimmed;
      const payload = await response.json();
      const translated = payload?.data?.translations?.[0]?.translatedText;
      if (typeof translated !== 'string' || !translated.trim()) return trimmed;
      const sanitized = decodeHtmlEntities(translated).trim();
      ptTranslationCache.set(cacheKey, sanitized);
      return sanitized;
    } catch {
      return trimmed;
    } finally {
      ptPendingTranslations.delete(cacheKey);
    }
  })();

  ptPendingTranslations.set(cacheKey, req);
  return req;
};

export const translatePortugueseQueryToEnglish = async (query: string): Promise<string> => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return '';
  }

  if (!GOOGLE_TRANSLATE_API_KEY) {
    if (!hasWarnedAboutMissingTranslateKey) {
      hasWarnedAboutMissingTranslateKey = true;
      console.warn('[GoogleTranslate] VITE_GOOGLE_TRANSLATE_API_KEY ausente. A busca vai usar apenas os termos locais.');
    }

    return trimmedQuery;
  }

  if (!GOOGLE_TRANSLATE_ANDROID_PACKAGE || !GOOGLE_TRANSLATE_ANDROID_SHA1) {
    if (!hasWarnedAboutAndroidIdentity) {
      hasWarnedAboutAndroidIdentity = true;
      console.warn('[GoogleTranslate] Identificacao Android ausente. Defina VITE_GOOGLE_TRANSLATE_ANDROID_PACKAGE e VITE_GOOGLE_TRANSLATE_ANDROID_SHA1 para usar chave restrita.');
    }
    return trimmedQuery;
  }

  const cacheKey = normalizeTranslationQuery(trimmedQuery);
  if (!cacheKey) {
    return trimmedQuery;
  }

  const cachedTranslation = translationCache.get(cacheKey);
  if (cachedTranslation) {
    return cachedTranslation;
  }

  const pendingTranslation = pendingTranslations.get(cacheKey);
  if (pendingTranslation) {
    return pendingTranslation;
  }

  const translationRequest = (async () => {
    try {
      const response = await fetch(
        GOOGLE_TRANSLATE_ENDPOINT,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': GOOGLE_TRANSLATE_API_KEY,
            'X-Android-Package': GOOGLE_TRANSLATE_ANDROID_PACKAGE,
            'X-Android-Cert': GOOGLE_TRANSLATE_ANDROID_SHA1,
          },
          body: JSON.stringify({
            q: trimmedQuery,
            source: 'pt',
            target: 'en',
            format: 'text',
          }),
        },
      );

      if (!response.ok) {
        console.warn('[GoogleTranslate] Falha ao traduzir termo da busca.', {
          status: response.status,
          query: trimmedQuery,
        });
        return trimmedQuery;
      }

      const payload = await response.json();
      const translatedText = payload?.data?.translations?.[0]?.translatedText;
      if (typeof translatedText !== 'string' || !translatedText.trim()) {
        return trimmedQuery;
      }

      const sanitizedTranslation = decodeHtmlEntities(translatedText).trim();
      translationCache.set(cacheKey, sanitizedTranslation);
      return sanitizedTranslation;
    } catch (error) {
      console.warn('[GoogleTranslate] Erro ao traduzir termo da busca.', {
        query: trimmedQuery,
        error,
      });
      return trimmedQuery;
    } finally {
      pendingTranslations.delete(cacheKey);
    }
  })();

  pendingTranslations.set(cacheKey, translationRequest);
  return translationRequest;
};
