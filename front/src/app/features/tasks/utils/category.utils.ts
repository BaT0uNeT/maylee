import { CATEGORIES } from '../constants/categories.constants';
import { Category } from '../model/task.model';

export function categoryById(id: string): Category {
  return CATEGORIES.find((category) => category.id === id)!;
}
