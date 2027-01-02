import { Product } from '../model/product.model';

// Sans accents, majuscules ni ponctuation : « Huile d'olive » → « huile d olive »
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9%]+/g, ' ')
    .trim();
}

// Place, dans le nom, des mots saisis ; un début de mot ou un pluriel suffit : « pomme de t » → « Pommes de terre »
function findWords(name: string, typed: string[]): number {
  const words = normalize(name).split(' ');
  return words.findIndex((_, start) =>
    typed.every((text, index) => {
      const word = words.at(start + index);
      return word?.startsWith(text) || word === text.replace(/[sx]$/, '');
    }),
  );
}

// Produits qui contiennent les mots saisis ; d'abord ceux qui commencent par eux
export function searchProducts(products: Product[], text: string): Product[] {
  const query = normalize(text);
  if (!query) return [];
  const typed = query.split(' ');
  const matches = products.filter(({ name }) => findWords(name, typed) >= 0);
  const first = matches.filter(({ name }) => findWords(name, typed) === 0);
  return [...first, ...matches.filter((product) => !first.includes(product))];
}
