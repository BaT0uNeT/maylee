import { NonNullableFormBuilder, Validators } from '@angular/forms';

import { NewTask, Priority, Task } from '../model/task.model';

// Formulaire d'une tâche, pré-rempli avec les valeurs fournies
export function createTaskForm(fb: NonNullableFormBuilder, task: Partial<Task> & Pick<Task, 'date'>) {
  return fb.group({
    title: [task.title ?? '', [Validators.required, Validators.pattern(/\S/)]],
    description: [task.description ?? '', Validators.maxLength(200)],
    date: task.date,
    startTime: fb.control<string | null>(task.startTime ?? null),
    endTime: fb.control<string | null>(task.endTime ?? null),
    categoryId: fb.control<string | null>(task.categoryId ?? null, Validators.required),
    priority: fb.control<Priority>(task.priority ?? 'medium'),
    reminder: task.reminder ?? false,
  });
}

export type TaskForm = ReturnType<typeof createTaskForm>;

export function toTaskInput(form: TaskForm): NewTask {
  const { title, description, date, startTime, endTime, categoryId, priority, reminder } = form.getRawValue();
  return {
    title: title.trim(),
    description: description.trim() || undefined,
    date,
    startTime: startTime ?? undefined,
    endTime: endTime ?? undefined,
    categoryId: categoryId!,
    priority,
    reminder,
  };
}
