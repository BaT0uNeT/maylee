import { DayItem, NewTask, Task } from '../model/task.model';

// Seul point d'accès aux données pour le store ; l'implémentation (Local, puis Http) est choisie dans main.ts
export abstract class TaskRepository {
  abstract listForDay(day: string): Promise<DayItem[]>;
  // Jours de l'intervalle [from, to] qui ont au moins un élément
  abstract datesWithItems(from: string, to: string): Promise<string[]>;
  abstract getTask(id: string): Promise<Task | undefined>;
  // Ajoute la tâche en fin de journée
  abstract createTask(task: NewTask): Promise<void>;
  abstract updateTask(id: string, task: NewTask): Promise<void>;
  abstract setDone(id: string, done: boolean): Promise<void>;
  abstract deleteTask(id: string): Promise<void>;
  // Réécrit l'ordre des tâches du jour selon la liste d'ids
  abstract reorderDay(ids: string[]): Promise<void>;
}
