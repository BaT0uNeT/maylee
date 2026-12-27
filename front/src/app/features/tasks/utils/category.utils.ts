import { CATEGORY_COLORS } from '@core/constants/category-colors.constants';
import { CategoryColor } from '@core/model/category-color.model';
import { Category } from '../model/task.model';

// Nom déjà pris par une autre catégorie, sans tenir compte des majuscules ni des espaces autour
export function isLabelTaken(categories: Category[], label: string, exceptId?: string): boolean {
  const key = label.trim().toLocaleLowerCase();
  return categories.some((category) => category.id !== exceptId && category.label.toLocaleLowerCase() === key);
}

// Première couleur de la palette encore libre, sinon la première
export function freeColor(categories: Category[]): CategoryColor {
  const used = new Set(categories.map((category) => category.color));
  return CATEGORY_COLORS.find((color) => !used.has(color)) ?? 1;
}
