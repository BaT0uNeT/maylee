import { Channel } from '@capacitor/local-notifications';

import { ReminderSettings } from '../model/reminder.model';

// Catégorie de notifications visible dans les réglages Android ; importance 4 : s'affiche en haut de l'écran
export const REMINDER_CHANNEL: Channel = { id: 'reminders', name: 'Rappels', importance: 4, vibration: true };

export const REMINDER_SETTINGS_KEY = 'reminder-settings';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = { enabled: false, minutesBefore: 0, untimedAt: '09:00' };

export const REMINDER_DELAYS = [
  { minutes: 0, name: "À l'heure" },
  { minutes: 10, name: '10 min avant' },
  { minutes: 30, name: '30 min avant' },
  { minutes: 60, name: '1 h avant' },
];
