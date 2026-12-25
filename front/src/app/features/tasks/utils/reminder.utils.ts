import { Task } from '../model/task.model';

// Heure de la tâche, ou 9 h sans horaire
export function reminderDate({ date, startTime }: Pick<Task, 'date' | 'startTime'>): Date {
  return new Date(`${date}T${startTime ?? '09:00'}`);
}

// Android exige un entier de 32 bits : empreinte stable de l'id de la tâche
export function reminderId(taskId: string): number {
  return [...taskId].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 0);
}
