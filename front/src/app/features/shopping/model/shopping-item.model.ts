export interface ShoppingItem {
  id: string;
  name: string;
  quantity?: number;
  unit?: string;
  // Dans le panier
  checked: boolean;
}

// Saisie d'un article ; le reste est fixé par l'API
export type NewShoppingItem = Omit<ShoppingItem, 'id' | 'checked'>;
