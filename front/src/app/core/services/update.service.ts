import { Injectable, inject } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { AlertController, LoadingController } from '@ionic/angular';

import { REQUEST_TIMEOUT } from '../constants/http.constants';
import { FAILED_VERSION_KEY, INSTALLER_URL, RELEASES_URL, VERSION_URL } from '../constants/update.constants';
import { AlertService } from './alert.service';

// Contenu du fichier de version joint à chaque release avec l'APK ou l'IPA
interface AppVersion {
  versionCode: number;
  versionName: string;
  // Empreinte SHA-256 de www.zip, exigée par le plugin
  checksum: string;
}

@Injectable({ providedIn: 'root' })
export class UpdateService {
  private readonly alerts = inject(AlertService);
  private readonly alertController = inject(AlertController);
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
    const needsInstaller = latest.versionCode > Number(build);
    const hasFailed = latest.versionName === localStorage.getItem(FAILED_VERSION_KEY);
    if (!needsInstaller && (hasFailed || !this.isNewer(latest.versionName, current))) return;

    // Une seule proposition par version et par lancement
    this.proposedVersion = latest.versionName;
    if (!(await this.propose(latest))) return;
    // Capacitor ouvre les adresses externes dans le navigateur, qui télécharge l'APK ou l'IPA
    if (needsInstaller) window.location.href = INSTALLER_URL;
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
      const alert = await this.alertController.create({
        header: 'Mise à jour impossible',
        subHeader: 'Vérifie ta connexion, puis relance l’application.',
        message: error instanceof Error ? error.message : String(error),
        buttons: ['OK'],
      });
      await alert.present();
    }
  }

  // Sans réseau ou sans release : pas de mise à jour, pas de message
  private async fetchLatest(): Promise<AppVersion | undefined> {
    try {
      const { status, data } = await CapacitorHttp.get({ url: VERSION_URL, responseType: 'json', connectTimeout: REQUEST_TIMEOUT, readTimeout: REQUEST_TIMEOUT });
      return status === 200 ? (data as AppVersion) : undefined;
    } catch {
      return undefined;
    }
  }

  private propose(latest: AppVersion): Promise<boolean> {
    return this.alerts.confirm(
      'Mise à jour disponible',
      `La version ${latest.versionName} est prête.`,
      { text: 'Mettre à jour', role: 'confirm' },
      'Plus tard',
    );
  }
}
