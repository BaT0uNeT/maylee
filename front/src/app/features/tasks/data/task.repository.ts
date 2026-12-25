import { Category, DayItem, NewTask, Task } from '../model/task.model';

// Seul point d'accès aux données pour le store ; l'implémentation (Local, puis Http) est choisie dans main.ts
export abstract class TaskRepository {
  abstract listForDay(day: string): Promise<DayItem[]>;
  // Jours de l'intervalle [from, to] qui ont au moins un élément
  abstract datesWithItems(from: string, to: string): Promise<string[]>;
  // Tâches non terminées, à partir du jour `from`, dont le rappel est activé
  abstract listReminders(from: string): Promise<Task[]>;
  abstract getTask(id: string): Promise<Task | undefined>;
  // Ajoute la tâche en fin de journée
  abstract createTask(task: NewTask): Promise<void>;
  abstract updateTask(id: string, task: NewTask): Promise<void>;
  abstract setDone(id: string, done: boolean): Promise<void>;
  abstract deleteTask(id: string): Promise<void>;
  // Réécrit l'ordre des tâches du jour selon la liste d'ids
  abstract reorderDay(ids: string[]): Promise<void>;
  // Triées par `order`
  abstract listCategories(): Promise<Category[]>;
  // Ajoute la catégorie en fin de liste
  abstract createCategory(category: Pick<Category, 'label' | 'color'>): Promise<Category>;
  abstract updateCategory(id: string, changes: Pick<Category, 'label' | 'color'>): Promise<void>;
  // Les tâches de la catégorie passent dans `replacementId`
  abstract deleteCategory(id: string, replacementId: string): Promise<void>;
  // `id` devient la seule catégorie par défaut ; sans `id`, plus aucune
  abstract setDefaultCategory(id?: string): Promise<void>;
  // Réécrit l'ordre des catégories selon la liste d'ids
  abstract reorderCategories(ids: string[]): Promise<void>;
  // Nombre de tâches par id de catégorie (catégories sans tâche absentes)
  abstract countTasksByCategory(): Promise<Record<string, number>>;
}
