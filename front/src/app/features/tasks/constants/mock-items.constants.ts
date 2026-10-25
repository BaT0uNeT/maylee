import { addDays, toIsoDate } from '../../../core/utils/date.utils';
import { DayItem } from '../model/task.model';

const today = toIsoDate(new Date());

export const MOCK_ITEMS: DayItem[] = [
  { id: 'math', title: 'Réviser les maths', date: today, startTime: '09:35', endTime: '10:15', categoryId: 'education', priority: 'high', reminder: true, repeats: false, done: false },
  { id: 'run', title: 'Courir 2 km', date: today, categoryId: 'health', priority: 'medium', reminder: false, repeats: false, done: true },
  { id: 'team', title: "Réunion d'équipe", date: today, startTime: '12:00', endTime: '14:00', categoryId: 'work', priority: 'high', reminder: true, repeats: false, done: false },
  { id: 'meditate', title: 'Méditer', date: today, categoryId: 'personal', priority: 'low', reminder: false, repeats: true, done: false },
  { id: 'dinner', title: 'Préparer le dîner', date: today, startTime: '18:30', endTime: '19:30', categoryId: 'family', priority: 'medium', reminder: false, repeats: false, done: false },
  { id: 'dentist', title: 'Appeler le dentiste', date: addDays(today, -2), categoryId: 'health', priority: 'medium', reminder: false, repeats: false, done: true },
  { id: 'groceries', title: 'Faire les courses', date: addDays(today, 1), startTime: '17:00', categoryId: 'family', priority: 'low', reminder: false, repeats: false, done: false },
];
