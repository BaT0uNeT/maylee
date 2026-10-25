import { Priority } from '../model/task.model';

export const PRIORITIES: Record<Priority, { dots: number; label: string }> = {
  high: { dots: 3, label: 'Priorité haute' },
  medium: { dots: 2, label: 'Priorité moyenne' },
  low: { dots: 1, label: 'Priorité basse' },
};
