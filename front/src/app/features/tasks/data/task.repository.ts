import { DayItem } from '../model/task.model';

// Seul point d'accès aux données pour le store ; l'implémentation (Local, puis Http) est choisie dans main.ts
export abstract class TaskRepository {
  abstract listForDay(day: string): Promise<DayItem[]>;
  // Jours de l'intervalle [from, to] qui ont au moins un élément
  abstract datesWithItems(from: string, to: string): Promise<string[]>;
  abstract setDone(id: string, done: boolean): Promise<void>;
}
