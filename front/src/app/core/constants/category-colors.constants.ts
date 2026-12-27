import { CategoryColor } from '../model/category-color.model';

export const CATEGORY_COLORS: CategoryColor[] = [1, 2, 3, 4, 5, 6, 7, 8];

export const CATEGORY_COLOR_NAMES: Record<CategoryColor, string> = {
  1: 'Violet',
  2: 'Vert',
  3: 'Bleu',
  4: 'Orange',
  5: 'Rose',
  6: 'Jaune',
  7: 'Turquoise',
  8: 'Ardoise',
};

// Classes écrites en entier pour que Tailwind les détecte
export const CATEGORY_COLOR_CLASSES: Record<CategoryColor, { bg: string; fg: string; border: string; accent: string }> = {
  1: { bg: 'bg-cat-1-bg', fg: 'text-cat-1-fg', border: 'border-cat-1-fg', accent: 'cat-accent-1' },
  2: { bg: 'bg-cat-2-bg', fg: 'text-cat-2-fg', border: 'border-cat-2-fg', accent: 'cat-accent-2' },
  3: { bg: 'bg-cat-3-bg', fg: 'text-cat-3-fg', border: 'border-cat-3-fg', accent: 'cat-accent-3' },
  4: { bg: 'bg-cat-4-bg', fg: 'text-cat-4-fg', border: 'border-cat-4-fg', accent: 'cat-accent-4' },
  5: { bg: 'bg-cat-5-bg', fg: 'text-cat-5-fg', border: 'border-cat-5-fg', accent: 'cat-accent-5' },
  6: { bg: 'bg-cat-6-bg', fg: 'text-cat-6-fg', border: 'border-cat-6-fg', accent: 'cat-accent-6' },
  7: { bg: 'bg-cat-7-bg', fg: 'text-cat-7-fg', border: 'border-cat-7-fg', accent: 'cat-accent-7' },
  8: { bg: 'bg-cat-8-bg', fg: 'text-cat-8-fg', border: 'border-cat-8-fg', accent: 'cat-accent-8' },
};
