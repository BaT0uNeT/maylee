export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isIsoDate(value: string): boolean {
  return toIsoDate(parseIsoDate(value)) === value;
}

export function addDays(iso: string, days: number): string {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

// Les 7 jours (lundi → dimanche) de la semaine
export function weekDays(iso: string): string[] {
  const monday = addDays(iso, -((parseIsoDate(iso).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

// Premier jour du mois, décalé de `months` mois
export function startOfMonth(iso: string, months = 0): string {
  const date = parseIsoDate(iso);
  return toIsoDate(new Date(date.getFullYear(), date.getMonth() + months, 1));
}

// Jours de la grille du mois : semaines complètes, lundi → dimanche
export function monthDays(iso: string): string[] {
  const end = weekDays(addDays(startOfMonth(iso, 1), -1))[6];
  const days: string[] = [];
  for (let day = weekDays(startOfMonth(iso))[0]; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}
