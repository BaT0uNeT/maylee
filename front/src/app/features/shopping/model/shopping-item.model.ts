import { ProductCategory } from './product.model';

export interface ShoppingItem {
  id: string;
  name: string;
  category: ProductCategory;
  // Faux pour un produit commun à tous les comptes
  categoryEditable: boolean;
  quantity?: number;
  unit?: string;
  // Dans le panier
  checked: boolean;
}

// Saisie d'un article ; le reste est fixé par l'API
export type NewShoppingItem = Pick<ShoppingItem, 'name' | 'quantity' | 'unit'>;
export type ShoppingItemChanges = Pick<ShoppingItem, 'quantity' | 'unit' | 'category'>;
