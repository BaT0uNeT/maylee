// Copie du tableau, avec l'élément `from` déplacé à la position `to`
export function moveInArray<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
