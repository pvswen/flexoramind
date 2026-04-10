/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
  readonly VITE_GOOGLE_MAPS_ANDROID_API_KEY?: string;
  readonly VITE_GOOGLE_TRANSLATE_API_KEY?: string;
  readonly VITE_GOOGLE_TRANSLATE_ANDROID_PACKAGE?: string;
  readonly VITE_GOOGLE_TRANSLATE_ANDROID_SHA1?: string;
  readonly VITE_MOBILE_UPDATE_MANIFEST_URL?: string;
  readonly VITE_EXERCISEDB_RAPIDAPI_KEY?: string;
  readonly VITE_EXERCISEDB_RAPIDAPI_HOST?: string;
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_FIREBASE_MEASUREMENT_ID?: string;
  readonly VITE_FIREBASE_DATABASE_ID?: string;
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

declare namespace JSX {
  interface IntrinsicElements {
    'capacitor-google-map': import('react').DetailedHTMLProps<import('react').HTMLAttributes<HTMLElement>, HTMLElement>;
  }
}
