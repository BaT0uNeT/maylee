import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { App } from '@capacitor/app';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { BundleInfo, CapacitorUpdater } from '@capgo/capacitor-updater';
import { AlertController, ModalController } from '@ionic/angular';

import { APK_URL, FAILED_VERSION_KEY, VERSION_URL, WEB_URL } from '../constants/update.constants';

// Contenu de version.json, joint à chaque release avec l'APK
interface AppVersion {
  versionCode: number;
  versionName: string;
}

@Injectable({ providedIn: 'root' })
export class UpdateService {
  private readonly alerts = inject(AlertController);
  private readonly modals = inject(ModalController);
  private readonly router = inject(Router);

  private checking = false;
  private apkProposed = false;

  // Vérifie au lancement, puis à chaque retour dans l'appli
  start(): void {
    if (!Capacitor.isNativePlatform()) return;
    void this.check();
    void App.addListener('resume', () => void this.check());
  }

  private async check(): Promise<void> {
    if (this.checking) return;
    this.checking = true;
    try {
      await this.update();
    } finally {
      this.checking = false;
    }
  }

  private async update(): Promise<void> {
    // Sans cet appel, le plugin revient à la version précédente au bout de 10 s
    const { bundle } = await CapacitorUpdater.notifyAppReady();
    const { build, version } = await App.getInfo();
    const current = bundle.version === 'builtin' ? version : bundle.version;

    // Version qui n'a pas démarré : ne pas la réinstaller en boucle
    const failed = await CapacitorUpdater.getFailedUpdate();
    if (failed?.bundle) localStorage.setItem(FAILED_VERSION_KEY, failed.bundle.version);

    const { bundles } = await CapacitorUpdater.list();
    let ready = bundles.find((item) => item.status === 'pending' && this.isNewer(item.version, current));
    if (!ready) {
      const latest = await this.fetchLatest();
      if (!latest) return;
      if (latest.versionCode > Number(build)) return this.propose(latest);
      if (!this.isNewer(latest.versionName, current)) return;
      if (latest.versionName === localStorage.getItem(FAILED_VERSION_KEY)) return;
      ready = await this.download(latest);
    }
    // Recharge l'appli ; en pleine saisie, attend le prochain retour dans l'appli
    if (ready && !(await this.isEditing())) await CapacitorUpdater.set({ id: ready.id });
  }

  private isNewer(version: string, current: string): boolean {
    return version.localeCompare(current, undefined, { numeric: true }) > 0;
  }

  private async isEditing(): Promise<boolean> {
    return this.router.url.startsWith('/tasks/edit') || !!(await this.modals.getTop());
  }

  // En cas d'échec, nouvel essai à la prochaine vérification
  private download({ versionName }: AppVersion): Promise<BundleInfo | undefined> {
    return CapacitorUpdater.download({ url: WEB_URL, version: versionName }).catch(() => undefined);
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

  // Une seule fois par lancement
  private async propose(latest: AppVersion): Promise<void> {
    if (this.apkProposed) return;
    this.apkProposed = true;
    const alert = await this.alerts.create({
      header: 'Mise à jour disponible',
      message: `La version ${latest.versionName} est prête.`,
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
