import { Channel } from '@capacitor/local-notifications';

import { ReminderSettings } from '../model/reminder.model';

// Catégorie de notifications visible dans les réglages Android ; importance 4 : s'affiche en haut de l'écran
export const REMINDER_CHANNEL: Channel = { id: 'reminders', name: 'Rappels', importance: 4, vibration: true };

export const REMINDER_SETTINGS_KEY = 'reminder-settings';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = { enabled: false, minutesBefore: 0, untimedAt: '09:00' };

// Minutes avant l'heure de la tâche
export const REMINDER_DELAYS = [
  { value: 0, name: "À l'heure" },
  { value: 10, name: '10 min avant' },
  { value: 30, name: '30 min avant' },
  { value: 60, name: '1 h avant' },
];
