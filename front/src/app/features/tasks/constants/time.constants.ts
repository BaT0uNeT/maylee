export const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));

export const MINUTES = Array.from({ length: 60 }, (_, minute) => String(minute).padStart(2, '0'));

export const DURATIONS: { minutes: number | null; name: string }[] = [
  { minutes: null, name: 'Aucune' },
  { minutes: 15, name: '15 min' },
  { minutes: 30, name: '30 min' },
  { minutes: 60, name: '1 h' },
  { minutes: 120, name: '2 h' },
];
