import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

import { MAX_NOTIFICATIONS, NOTIFICATION_CHANNEL } from '../constants/notification.constants';
import { AppNotification } from '../model/notification.model';

// Notifications confiées au téléphone avec leur heure : il les affiche seul, même appli fermée.
// Dans le navigateur, rien n'est programmé : seule l'appli installée sait le faire.
@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly available = Capacitor.isNativePlatform();

  // Si c'est une notification qui a lancé l'appli, le plugin garde l'information jusqu'à cet appel
  onTap(handler: (data: AppNotification['data']) => void): void {
    if (!this.available) return;
    void LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) =>
      handler((notification.extra ?? {}) as AppNotification['data']),
    );
  }

  // Demande le droit d'afficher des notifications ; renvoie `true` s'il est accordé.
  // Déjà accordé, ou refusé définitivement : le téléphone répond sans rien afficher.
  async requestPermission(): Promise<boolean> {
    if (!this.available) return true;
    const { display } = await LocalNotifications.requestPermissions();
    return display === 'granted';
  }

  async hasPermission(): Promise<boolean> {
    const { display } = await LocalNotifications.checkPermissions();
    return display === 'granted';
  }

  cancelAll(): Promise<void> {
    return LocalNotifications.cancelAll();
  }

  // Efface toutes les notifications programmées, puis programme celles-ci
  async replaceAll(notifications: AppNotification[]): Promise<void> {
    await this.cancelAll();
    // Heure déjà passée : pas de notification ; les plus proches d'abord si le téléphone en limite le nombre
    const upcoming = notifications
      .filter(({ at }) => at.getTime() > Date.now())
      .sort((a, b) => a.at.getTime() - b.at.getTime())
      .slice(0, MAX_NOTIFICATIONS);
    if (!upcoming.length) return;

    // Les canaux n'existent que sur Android ; sans effet si celui-ci existe déjà
    if (Capacitor.getPlatform() === 'android') await LocalNotifications.createChannel(NOTIFICATION_CHANNEL);
    await LocalNotifications.schedule({
      notifications: upcoming.map(({ id, at, data, ...content }) => ({
        ...content,
        id: this.toNumericId(id),
        extra: data,
        channelId: NOTIFICATION_CHANNEL.id,
        // Logo en couleur : Android n'affiche la petite icône qu'en une seule teinte
        largeIcon: 'ic_notification_large',
        // Son par défaut de l'iPhone, muet sans cette valeur ; sur Android, c'est le canal qui décide
        sound: 'default',
        // Sonne aussi quand le téléphone est en veille prolongée
        schedule: { at, allowWhileIdle: true },
      })),
    });
  }

  // Le plugin exige un entier, de 32 bits sur Android : empreinte stable de l'id
  private toNumericId(id: string): number {
    return [...id].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 0);
  }
}
