import { Injectable, effect, inject, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { NavController } from '@ionic/angular';

import { AuthService } from '@core/services/auth.service';
import { todayIso } from '@core/utils/date.utils';
import { DEFAULT_REMINDER_SETTINGS, REMINDER_CHANNEL, REMINDER_SETTINGS_KEY } from '../constants/reminder.constants';
import { TaskRepository } from '../data/task.repository';
import { ReminderSettings } from '../model/reminder.model';
import { buildReminders } from '../utils/reminder.utils';

// Transforme les tâches à faire en notifications Android, selon les choix de la page « Réglages ».
// L'appli confie au téléphone une liste de notifications avec leur heure ; il les affiche seul, même appli fermée.
// Cette liste n'est jamais modifiée au cas par cas : à chaque changement, on l'efface et on la refait depuis les tâches du compte.
// Dans le navigateur, rien n'est programmé : seul l'APK sait le faire.
@Injectable({ providedIn: 'root' })
export class ReminderService {
  private readonly auth = inject(AuthService);
  private readonly repository = inject(TaskRepository);
  private readonly nav = inject(NavController);
  // Dernière synchronisation lancée ; la suivante attend qu'elle soit finie
  private last = Promise.resolve();

  // Réglages gardés sur le téléphone ; ceux par défaut tant que rien n'est enregistré
  private readonly state = signal<ReminderSettings>({
    ...DEFAULT_REMINDER_SETTINGS,
    ...(JSON.parse(localStorage.getItem(REMINDER_SETTINGS_KEY) ?? '{}') as Partial<ReminderSettings>),
  });
  readonly settings = this.state.asReadonly();

  constructor() {
    // Au lancement, à la connexion et à la déconnexion
    effect(() => {
      this.auth.token();
      this.sync();
    });
  }

  // Enregistre les réglages, puis reprogramme tous les rappels avec
  updateSettings(changes: Partial<ReminderSettings>): void {
    this.saveSettings(changes);
    this.sync();
  }

  // À appeler au démarrage : toucher une notification affiche le jour de sa tâche.
  // Si c'est elle qui a lancé l'appli, le plugin garde l'information jusqu'à cet appel.
  start(): void {
    if (!Capacitor.isNativePlatform()) return;
    void LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
      const { day } = (notification.extra ?? {}) as { day?: string };
      if (day) void this.nav.navigateBack('/tasks/day', { queryParams: { date: day } });
    });
  }

  // À appeler après chaque changement de tâche (création, modification, suppression, case cochée).
  // Les appels passent l'un après l'autre : si on coche deux tâches très vite, le second repart des tâches à jour.
  sync(): void {
    if (!Capacitor.isNativePlatform()) return;
    const run = () => this.scheduleAll();
    // `run` deux fois : on continue même si la synchronisation précédente a échoué
    this.last = this.last.then(run, run);
  }

  // Demande le droit d'afficher des notifications ; renvoie `true` s'il est accordé.
  // Déjà accordé, ou refusé définitivement : Android répond sans rien afficher.
  async requestPermission(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    const { display } = await LocalNotifications.requestPermissions();
    return display === 'granted';
  }

  // Efface tous les rappels programmés, puis programme ceux du compte
  private async scheduleAll(): Promise<void> {
    if (!this.settings().enabled || !this.auth.token()) {
      await LocalNotifications.cancelAll();
      return;
    }

    // Droit retiré dans les réglages Android : l'interrupteur de l'appli revient à l'arrêt
    const { display } = await LocalNotifications.checkPermissions();
    if (display !== 'granted') {
      this.saveSettings({ enabled: false });
      await LocalNotifications.cancelAll();
      return;
    }

    // Lues avant l'effacement : si l'API ne répond pas, les rappels déjà programmés restent
    const tasks = await this.repository.listPending(todayIso());
    await LocalNotifications.cancelAll();
    const notifications = buildReminders(tasks, this.settings())
      // Heure déjà passée aujourd'hui : pas de rappel
      .filter(({ at }) => at.getTime() > Date.now())
      .map(({ at, day, ...content }) => ({
        ...content,
        extra: { day },
        channelId: REMINDER_CHANNEL.id,
        // Sonne aussi quand le téléphone est en veille prolongée
        schedule: { at, allowWhileIdle: true },
      }));
    if (!notifications.length) return;

    // Sans effet si le canal « Rappels » existe déjà
    await LocalNotifications.createChannel(REMINDER_CHANNEL);
    await LocalNotifications.schedule({ notifications });
  }

  private saveSettings(changes: Partial<ReminderSettings>): void {
    this.state.update((settings) => ({ ...settings, ...changes }));
    localStorage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify(this.state()));
  }
}
