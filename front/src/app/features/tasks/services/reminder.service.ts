import { Injectable, effect, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular';

import { AuthService } from '@core/services/auth.service';
import { NotificationService } from '@core/services/notification.service';
import { todayIso } from '@core/utils/date.utils';
import { DEFAULT_REMINDER_SETTINGS, REMINDER_SETTINGS_KEY } from '../constants/reminder.constants';
import { ReminderSettings } from '../model/reminder.model';
import { buildReminders } from '../utils/reminder.utils';
import { TaskService } from './task.service';

// Transforme les tâches à faire en notifications, selon les choix de la page « Réglages ».
// Les rappels ne sont jamais modifiés au cas par cas : à chaque changement, on les efface et on les refait depuis les tâches du compte.
@Injectable({ providedIn: 'root' })
export class ReminderService {
  private readonly auth = inject(AuthService);
  private readonly tasks = inject(TaskService);
  private readonly notifications = inject(NotificationService);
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
  start(): void {
    this.notifications.onTap(({ day }) => {
      if (day) void this.nav.navigateBack('/tasks/day', { queryParams: { date: day } });
    });
  }

  // À appeler après chaque changement de tâche (création, modification, suppression, case cochée).
  // Les appels passent l'un après l'autre : si on coche deux tâches très vite, le second repart des tâches à jour.
  sync(): void {
    if (!this.notifications.available) return;
    const run = () => this.scheduleAll();
    // `run` deux fois : on continue même si la synchronisation précédente a échoué
    this.last = this.last.then(run, run);
  }

  // Efface tous les rappels programmés, puis programme ceux du compte
  private async scheduleAll(): Promise<void> {
    if (!this.settings().enabled || !this.auth.token()) {
      await this.notifications.cancelAll();
      return;
    }

    // Droit retiré dans les réglages du téléphone : l'interrupteur de l'appli revient à l'arrêt
    if (!(await this.notifications.hasPermission())) {
      this.saveSettings({ enabled: false });
      await this.notifications.cancelAll();
      return;
    }

    // Lues avant l'effacement : si l'API ne répond pas, les rappels déjà programmés restent
    const tasks = await this.tasks.listPending(todayIso());
    await this.notifications.replaceAll(buildReminders(tasks, this.settings()));
  }

  private saveSettings(changes: Partial<ReminderSettings>): void {
    this.state.update((settings) => ({ ...settings, ...changes }));
    localStorage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify(this.state()));
  }
}
