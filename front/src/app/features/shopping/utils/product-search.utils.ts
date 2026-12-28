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

// Produits dont un mot commence par le texte ; d'abord ceux dont c'est le premier mot
export function searchProducts(products: string[], text: string): string[] {
  const query = normalize(text);
  if (!query) return [];
  const matches = products.filter((product) => ` ${normalize(product)}`.includes(` ${query}`));
  const first = matches.filter((product) => normalize(product).startsWith(query));
  return [...first, ...matches.filter((product) => !first.includes(product))];
}
