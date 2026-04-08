/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
  readonly VITE_GOOGLE_MAPS_ANDROID_API_KEY?: string;
  readonly VITE_MOBILE_UPDATE_MANIFEST_URL?: string;
  readonly VITE_MOBILE_UPDATE_PAGE_URL?: string;
  readonly VITE_MOBILE_UPDATE_DOWNLOAD_URL?: string;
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
