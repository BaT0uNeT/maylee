import { CategoryColor } from '@core/model/category-color.model';
import { ProductCategory } from '../model/product.model';

// Dans l'ordre du magasin
export const PRODUCT_CATEGORIES: Record<ProductCategory, { label: string; icon: string; color: CategoryColor }> = {
  produce: { label: 'Fruits et légumes', icon: 'nutrition-outline', color: 2 },
  bakery: { label: 'Pain et viennoiseries', icon: 'bread-outline', color: 4 },
  meat: { label: 'Viandes et charcuterie', icon: 'drumstick-outline', color: 5 },
  fish: { label: 'Poissons', icon: 'fish-outline', color: 3 },
  dairy: { label: 'Crèmerie et œufs', icon: 'egg-outline', color: 6 },
  grocery: { label: 'Épicerie', icon: 'basket-outline', color: 1 },
  drinks: { label: 'Boissons', icon: 'wine-outline', color: 7 },
  frozen: { label: 'Surgelés', icon: 'snow-outline', color: 3 },
  household: { label: 'Maison et hygiène', icon: 'home-outline', color: 8 },
  other: { label: 'Autre', icon: 'ellipsis-horizontal-outline', color: 8 },
};
