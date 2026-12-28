import { NewShoppingItem } from '../model/shopping-item.model';

// Le nom, puis la quantité et une unité facultative
const ITEM_INPUT = /^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l)?$/i;

// « pommes 1,5 kg » → « pommes », 1.5, kg ; sans quantité, tout le texte est le nom
export function parseItem(text: string): NewShoppingItem {
  const match = ITEM_INPUT.exec(text);
  if (!match) return { name: text };
  const [, name, quantity, unit] = match;
  return { name, quantity: Number(quantity.replace(',', '.')), unit: unit?.toLowerCase() };
}
