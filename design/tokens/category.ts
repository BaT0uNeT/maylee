/**
 * Catégories de tâches — libellés et couleurs de la maquette.
 * À placer par exemple dans src/app/features/tasks/model/category.ts.
 *
 * Les couleurs sont aussi disponibles en variables CSS (--td-cat-*-bg / --td-cat-*-fg).
 * Ici, on garde les clés de variables pour que les composants appliquent le style via var(...)
 * sans coder de couleur en dur.
 */

export type Category = 'education' | 'health' | 'work' | 'personal' | 'family';

export interface CategoryTheme {
  /** Libellé affiché dans l'interface (français). */
  label: string;
  /** Variable CSS du fond teinté (carte de tâche, pastille non sélectionnée). */
  bgVar: string;
  /** Variable CSS de l'accent (texte de pastille, contour, pastille sélectionnée en fond). */
  fgVar: string;
}

export const CATEGORIES: Record<Category, CategoryTheme> = {
  education: { label: 'Éducation', bgVar: '--td-cat-education-bg', fgVar: '--td-cat-education-fg' },
  health: { label: 'Santé', bgVar: '--td-cat-health-bg', fgVar: '--td-cat-health-fg' },
  work: { label: 'Travail', bgVar: '--td-cat-work-bg', fgVar: '--td-cat-work-fg' },
  personal: { label: 'Perso', bgVar: '--td-cat-personal-bg', fgVar: '--td-cat-personal-fg' },
  family: { label: 'Famille', bgVar: '--td-cat-family-bg', fgVar: '--td-cat-family-fg' },
};

/** Ordre d'affichage dans les sélecteurs. */
export const CATEGORY_ORDER: Category[] = ['education', 'health', 'work', 'personal', 'family'];

export type Priority = 'high' | 'medium' | 'low';

export interface PriorityTheme {
  label: string;
  /** Nombre de barres remplies (sur 3). */
  bars: 1 | 2 | 3;
  /** Libellé pour les lecteurs d'écran. */
  a11yLabel: string;
}

export const PRIORITIES: Record<Priority, PriorityTheme> = {
  high: { label: 'Haute', bars: 3, a11yLabel: 'Priorité haute' },
  medium: { label: 'Moyenne', bars: 2, a11yLabel: 'Priorité moyenne' },
  low: { label: 'Basse', bars: 1, a11yLabel: 'Priorité basse' },
};
