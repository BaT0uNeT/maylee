export interface ReminderSettings {
  enabled: boolean;
  // Tâches avec horaire : minutes avant l'heure de la tâche
  minutesBefore: number;
  // Tâches sans horaire : heure du rappel, HH:mm
  untimedAt: string;
}

export interface Reminder {
  id: number;
  at: Date;
  // Jour ouvert quand on touche la notification, YYYY-MM-DD
  day: string;
  title: string;
  body: string;
  // Texte affiché quand on déplie la notification
  largeBody?: string;
}
