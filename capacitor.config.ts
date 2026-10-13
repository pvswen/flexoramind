/// <reference types="@capacitor-firebase/authentication" />

import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.flexoramind.life',
  appName: 'FlexoraMind',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: true,
      // apple.com: Entrar com a Apple no iOS (diretriz 4.8). Exige a capacidade no Xcode e o provedor no Firebase.
      providers: ['google.com', 'apple.com'],
    },
  }
};

export default config;
