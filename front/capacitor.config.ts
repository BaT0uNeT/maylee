import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'fr.liammay.todolist',
  appName: 'Maylee',
  webDir: 'www',
  plugins: {
    // Mises à jour gérées par UpdateService ; rien n'est envoyé au service Capgo
    CapacitorUpdater: { autoUpdate: false, statsUrl: '', updateUrl: '', channelUrl: '' },
  },
};

export default config;
