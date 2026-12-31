import { ProductCategory } from './product.model';

export interface ShoppingItem {
  id: string;
  name: string;
  category: ProductCategory;
  quantity?: number;
  unit?: string;
  // Dans le panier
  checked: boolean;
}

// Saisie d'un article ; le reste est fixé par l'API
export type NewShoppingItem = Omit<ShoppingItem, 'id' | 'category' | 'checked'>;
