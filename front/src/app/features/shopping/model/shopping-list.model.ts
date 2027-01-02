export interface ShoppingList {
  id: string;
  name: string;
  // Semaine ISO (2026-W46) d'une liste créée avec les recettes
  weekId?: string;
}
