import { PRODUCT_CATEGORIES } from '../constants/product-category.constants';
import { ProductCategory } from '../model/product.model';
import { NewShoppingItem, ShoppingItem } from '../model/shopping-item.model';

// Le nom, puis la quantité et une unité facultative
const ITEM_INPUT = /^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l)?$/i;

// « pommes 1,5 kg » → « pommes », 1.5, kg ; sans quantité, tout le texte est le nom
export function parseItem(text: string): NewShoppingItem {
  const match = ITEM_INPUT.exec(text);
  if (!match) return { name: text };
  const [, name, quantity, unit] = match;
  return { name, quantity: Number(quantity.replace(',', '.')), unit: unit?.toLowerCase() };
}

// Un nombre et une unité libre facultative
const QUANTITY_INPUT = /^(\d+(?:[.,]\d+)?)\s*(\p{L}.*)?$/u;

// « 2 boîtes » → 2, boîtes ; vide si le texte l'est ; `undefined` si ce n'est pas une quantité
export function parseQuantity(text: string): Pick<ShoppingItem, 'quantity' | 'unit'> | undefined {
  if (!text.trim()) return {};
  const [, number, unit] = QUANTITY_INPUT.exec(text.trim()) ?? [];
  const quantity = Number(number?.replace(',', '.'));
  return quantity > 0 ? { quantity, unit: unit?.toLowerCase() } : undefined;
}

// Un groupe par catégorie présente, dans l'ordre du magasin
export function groupByCategory(items: ShoppingItem[]): { category: ProductCategory; label: string; items: ShoppingItem[] }[] {
  return (Object.keys(PRODUCT_CATEGORIES) as ProductCategory[])
    .map((category) => ({
      category,
      label: PRODUCT_CATEGORIES[category].label,
      items: items.filter((item) => item.category === category),
    }))
    .filter((group) => group.items.length);
}
