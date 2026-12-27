export interface ReminderSettings {
  enabled: boolean;
  // Tâches avec horaire : minutes avant l'heure de la tâche
  minutesBefore: number;
  // Tâches sans horaire : heure du rappel, HH:mm
  untimedAt: string;
}
