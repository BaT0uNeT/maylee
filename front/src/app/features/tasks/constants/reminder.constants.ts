import { ReminderSettings } from '../model/reminder.model';

export const REMINDER_SETTINGS_KEY = 'reminder-settings';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = { enabled: false, minutesBefore: 0, untimedAt: '09:00' };

// Minutes avant l'heure de la tâche
export const REMINDER_DELAYS = [
  { value: 0, name: "À l'heure" },
  { value: 10, name: '10 min avant' },
  { value: 30, name: '30 min avant' },
  { value: 60, name: '1 h avant' },
];
