import { Priority } from '../model/task.model';

export const PRIORITIES: Record<Priority, { dots: number; name: string; label: string }> = {
  high: { dots: 3, name: 'Haute', label: 'Priorité haute' },
  medium: { dots: 2, name: 'Moyenne', label: 'Priorité moyenne' },
  low: { dots: 1, name: 'Basse', label: 'Priorité basse' },
};
