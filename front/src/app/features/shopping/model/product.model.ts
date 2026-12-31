export type ProductCategory =
  | 'produce'
  | 'bakery'
  | 'meat'
  | 'fish'
  | 'dairy'
  | 'grocery'
  | 'drinks'
  | 'frozen'
  | 'household'
  | 'other';

export interface Product {
  name: string;
  category: ProductCategory;
}
