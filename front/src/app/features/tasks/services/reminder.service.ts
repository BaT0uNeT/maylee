import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

import { todayIso } from '../../../core/utils/date.utils';
import { REMINDER_CHANNEL } from '../constants/reminder.constants';
import { TaskRepository } from '../data/task.repository';
import { reminderDate, reminderId } from '../utils/reminder.utils';

// Transforme les tâches dont « Me le rappeler » est activé en notifications Android.
// L'appli confie au téléphone une liste de notifications avec leur heure ; il les affiche seul, même appli fermée.
// Cette liste n'est jamais modifiée au cas par cas : à chaque changement, on l'efface et on la refait depuis la base.
// Dans le navigateur, rien n'est programmé : seul l'APK sait le faire.
@Injectable({ providedIn: 'root' })
export class ReminderService {
  private readonly repository = inject(TaskRepository);
  // Dernière synchronisation lancée ; la suivante attend qu'elle soit finie
  private last = Promise.resolve();

  // À appeler au démarrage et après chaque changement de tâche (création, modification, suppression, case cochée).
  // Les appels passent l'un après l'autre : si on coche deux tâches très vite, le second repart de la base à jour.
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

  // Efface tous les rappels programmés, puis programme ceux de la base
  private async scheduleAll(): Promise<void> {
    // Vérifie le droit sans le demander : pas de fenêtre Android au démarrage
    const { display } = await LocalNotifications.checkPermissions();
    if (display !== 'granted') return;

    await LocalNotifications.cancelAll();
    const tasks = await this.repository.listReminders(todayIso());
    const notifications = tasks
      .map((task) => ({ task, at: reminderDate(task) }))
      // Heure déjà passée aujourd'hui : pas de rappel
      .filter(({ at }) => at.getTime() > Date.now())
      .map(({ task, at }) => ({
        id: reminderId(task.id),
        title: task.title,
        body: task.startTime ? `Aujourd'hui à ${task.startTime}` : "Aujourd'hui",
        channelId: REMINDER_CHANNEL.id,
        // Sonne aussi quand le téléphone est en veille prolongée
        schedule: { at, allowWhileIdle: true },
      }));
    if (!notifications.length) return;

    // Sans effet si le canal « Rappels » existe déjà
    await LocalNotifications.createChannel(REMINDER_CHANNEL);
    await LocalNotifications.schedule({ notifications });
  }
}
