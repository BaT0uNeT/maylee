import { Injectable, inject } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { AlertController } from '@ionic/angular';

import { APK_URL, VERSION_URL } from '../constants/update.constants';

// Contenu de version.json, joint à chaque release avec l'APK
interface AppVersion {
  versionCode: number;
  versionName: string;
}

@Injectable({ providedIn: 'root' })
export class UpdateService {
  private readonly alerts = inject(AlertController);

  async check(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    const latest = await this.fetchLatest();
    const { build } = await App.getInfo();
    if (latest && latest.versionCode > Number(build)) await this.propose(latest);
  }

  // Sans réseau ou sans release : pas de mise à jour, pas de message
  private async fetchLatest(): Promise<AppVersion | undefined> {
    try {
      const { status, data } = await CapacitorHttp.get({ url: VERSION_URL, responseType: 'json' });
      return status === 200 ? (data as AppVersion) : undefined;
    } catch {
      return undefined;
    }
  }

  private async propose(latest: AppVersion): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Mise à jour disponible',
      message: `La version ${latest.versionName} est prête. Vos tâches sont conservées.`,
      buttons: [
        { text: 'Plus tard', role: 'cancel' },
        { text: 'Télécharger', role: 'confirm' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    // Capacitor ouvre les adresses externes dans le navigateur, qui télécharge l'APK
    if (role === 'confirm') window.location.href = APK_URL;
  }
}
