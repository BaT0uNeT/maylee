import { DayItem, Task } from '../model/task.model';

// Éléments d'un jour, dans l'ordre manuel
export function dayItems(tasks: Task[], day: string): DayItem[] {
  return tasks
    .filter((task) => task.date === day)
    .sort((a, b) => a.order - b.order)
    .map((task) => ({ ...task, repeats: false }));
}
