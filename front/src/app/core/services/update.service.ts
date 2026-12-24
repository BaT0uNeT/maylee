import { Injectable, inject } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { AlertController, LoadingController } from '@ionic/angular';

import { APK_URL, FAILED_VERSION_KEY, RELEASES_URL, VERSION_URL } from '../constants/update.constants';

// Contenu de version.json, joint à chaque release avec l'APK
interface AppVersion {
  versionCode: number;
  versionName: string;
  // Empreinte SHA-256 de www.zip, exigée par le plugin
  checksum: string;
}

@Injectable({ providedIn: 'root' })
export class UpdateService {
  private readonly alerts = inject(AlertController);
  private readonly loadings = inject(LoadingController);

  private checking = false;
  private proposedVersion = '';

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

    const latest = await this.fetchLatest();
    if (!latest || latest.versionName === this.proposedVersion) return;
    const needsApk = latest.versionCode > Number(build);
    const hasFailed = latest.versionName === localStorage.getItem(FAILED_VERSION_KEY);
    if (!needsApk && (hasFailed || !this.isNewer(latest.versionName, current))) return;

    // Une seule proposition par version et par lancement
    this.proposedVersion = latest.versionName;
    if (!(await this.propose(latest))) return;
    // Capacitor ouvre les adresses externes dans le navigateur, qui télécharge l'APK
    if (needsApk) window.location.href = APK_URL;
    else await this.install(latest);
  }

  private isNewer(version: string, current: string): boolean {
    return version.localeCompare(current, undefined, { numeric: true }) > 0;
  }

  // Télécharge le contenu web, puis recharge l'appli dessus
  private async install({ versionName, checksum }: AppVersion): Promise<void> {
    const loading = await this.loadings.create({ message: 'Mise à jour en cours…' });
    await loading.present();
    try {
      const url = `${RELEASES_URL}/download/v${versionName}/www.zip`;
      const { id } = await CapacitorUpdater.download({ url, version: versionName, checksum });
      await CapacitorUpdater.set({ id });
    } catch (error) {
      await loading.dismiss();
      const alert = await this.alerts.create({
        header: 'Mise à jour impossible',
        subHeader: 'Vérifiez la connexion, puis relancez l’application.',
        message: error instanceof Error ? error.message : String(error),
        buttons: ['OK'],
      });
      await alert.present();
    }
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

  private async propose(latest: AppVersion): Promise<boolean> {
    const alert = await this.alerts.create({
      header: 'Mise à jour disponible',
      message: `La version ${latest.versionName} est prête.`,
      buttons: [
        { text: 'Plus tard', role: 'cancel' },
        { text: 'Mettre à jour', role: 'confirm' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }
}
