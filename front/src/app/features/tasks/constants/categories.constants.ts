import { Category } from '../model/task.model';

// Catégories de départ, enregistrées dans la base à sa création
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'education', label: 'Éducation', color: 1, order: 0 },
  { id: 'health', label: 'Santé', color: 2, order: 1 },
  { id: 'work', label: 'Travail', color: 3, order: 2 },
  { id: 'personal', label: 'Perso', color: 4, order: 3 },
  { id: 'family', label: 'Famille', color: 5, order: 4 },
];
