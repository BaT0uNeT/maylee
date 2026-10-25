export type Priority = 'high' | 'medium' | 'low';

export interface Category {
  id: string;
  label: string;
  // Emplacement dans la palette du thème (--td-cat-1…5)
  color: 1 | 2 | 3 | 4 | 5;
}

// Élément affiché dans la liste d'un jour (tâche ponctuelle ou occurrence)
export interface DayItem {
  id: string;
  title: string;
  date: string;
  startTime?: string;
  endTime?: string;
  categoryId: string;
  priority: Priority;
  reminder: boolean;
  repeats: boolean;
  done: boolean;
}

export interface DayProgress {
  done: number;
  total: number;
  percent: number;
}
