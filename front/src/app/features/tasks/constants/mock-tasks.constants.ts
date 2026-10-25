import { addDays, toIsoDate } from '../../../core/utils/date.utils';
import { Task } from '../model/task.model';

const today = toIsoDate(new Date());
const createdAt = new Date().toISOString();

export const MOCK_TASKS: Task[] = [
  { id: 'math', title: 'Réviser les maths', date: today, startTime: '09:35', endTime: '10:15', categoryId: 'education', priority: 'high', reminder: true, done: false, order: 0, createdAt },
  { id: 'run', title: 'Courir 2 km', date: today, categoryId: 'health', priority: 'medium', reminder: false, done: true, order: 1, createdAt },
  { id: 'team', title: "Réunion d'équipe", date: today, startTime: '12:00', endTime: '14:00', categoryId: 'work', priority: 'high', reminder: true, done: false, order: 2, createdAt },
  { id: 'meditate', title: 'Méditer', date: today, categoryId: 'personal', priority: 'low', reminder: false, done: false, order: 3, createdAt },
  { id: 'dinner', title: 'Préparer le dîner', date: today, startTime: '18:30', endTime: '19:30', categoryId: 'family', priority: 'medium', reminder: false, done: false, order: 4, createdAt },
  { id: 'dentist', title: 'Appeler le dentiste', date: addDays(today, -2), categoryId: 'health', priority: 'medium', reminder: false, done: true, order: 0, createdAt },
  { id: 'groceries', title: 'Faire les courses', date: addDays(today, 1), startTime: '17:00', categoryId: 'family', priority: 'low', reminder: false, done: false, order: 0, createdAt },
];
