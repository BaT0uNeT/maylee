import { AppNotification } from '@core/model/notification.model';
import { ReminderSettings } from '../model/reminder.model';
import { Task } from '../model/task.model';

// `data.day` : jour ouvert quand on touche la notification
// Un rappel par tâche avec horaire, un seul par jour pour toutes celles sans horaire
export function buildReminders(tasks: Task[], settings: ReminderSettings): AppNotification[] {
  const untimed = tasks.filter((task) => !task.startTime);
  const days = [...new Set(untimed.map((task) => task.date))];
  return [
    ...tasks.filter((task) => task.startTime).map((task) => timedReminder(task, settings.minutesBefore)),
    ...days.map((day) => dayReminder(day, untimed.filter((task) => task.date === day), settings.untimedAt)),
  ];
}

function timedReminder(task: Task, minutesBefore: number): AppNotification {
  const at = new Date(`${task.date}T${task.startTime}`);
  at.setMinutes(at.getMinutes() - minutesBefore);
  return { id: reminderId(task.id), at, data: { day: task.date }, title: task.title, body: `À ${task.startTime}` };
}

function dayReminder(day: string, tasks: Task[], time: string): AppNotification {
  const titles = tasks.sort((a, b) => a.order - b.order).map((task) => task.title);
  const reminder = { id: reminderId(day), at: new Date(`${day}T${time}`), data: { day } };
  return titles.length === 1
    ? { ...reminder, title: titles[0], body: "Aujourd'hui" }
    : { ...reminder, title: `${titles.length} tâches aujourd'hui`, body: titles.join(', '), largeBody: titles.join('\n') };
}

// Android exige un entier de 32 bits : empreinte stable de l'id de la tâche, ou du jour
function reminderId(key: string): number {
  return [...key].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 0);
}
