import { CategoryColor } from '@core/model/category-color.model';

export type Priority = 'high' | 'medium' | 'low';

export interface Category {
  id: string;
  label: string;
  color: CategoryColor;
  order: number;
  // Présélectionnée dans « Nouvelle tâche » ; une seule à la fois
  isDefault?: boolean;
}

// Saisie d'une catégorie ; le reste est fixé à l'enregistrement
export type NewCategory = Pick<Category, 'label' | 'color'>;

// Tâche ponctuelle ; dates locales YYYY-MM-DD, heures HH:mm
export interface Task {
  id: string;
  title: string;
  description?: string;
  date: string;
  startTime?: string;
  categoryId: string;
  priority: Priority;
  done: boolean;
  // Position dans la journée
  order: number;
  createdAt: string;
}

// Saisie d'une nouvelle tâche ; le reste est fixé à l'enregistrement
export type NewTask = Omit<Task, 'id' | 'done' | 'order' | 'createdAt'>;

// Élément affiché dans la liste d'un jour (tâche ponctuelle ou occurrence)
export interface DayItem extends Task {
  repeats: boolean;
}

export interface DayProgress {
  done: number;
  total: number;
  percent: number;
}
