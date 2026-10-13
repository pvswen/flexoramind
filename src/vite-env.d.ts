/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_BASE_URL?: string;
  readonly VITE_USE_FIREBASE_EMULATORS?: string;
  readonly VITE_ERROR_REPORTING?: string;
  readonly VITE_GOOGLE_TRANSLATE_API_KEY?: string;
  readonly VITE_GOOGLE_TRANSLATE_ANDROID_PACKAGE?: string;
  readonly VITE_GOOGLE_TRANSLATE_ANDROID_SHA1?: string;
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_FIREBASE_MEASUREMENT_ID?: string;
  readonly VITE_FIREBASE_DATABASE_ID?: string;
  readonly VITE_STRIPE_PUBLISHABLE_KEY?: string;
  readonly VITE_STRIPE_PRICE_PRO_MONTHLY?: string;
  readonly VITE_STRIPE_PRICE_PRO_YEARLY?: string;
  /** "true" libera todos os recursos para testes (nunca em produção). */
  readonly VITE_TEMPORARY_FULL_ACCESS?: string;
  /** Chave do reCAPTCHA Enterprise para o App Check na web. */
  readonly VITE_APP_CHECK_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.svg?url" {
  const content: string;
  export default content;
}

declare const __APP_VERSION__: string;
declare const __APP_UPDATE_CHANNEL__: string;
