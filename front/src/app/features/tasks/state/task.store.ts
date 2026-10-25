import { Injectable, computed, inject, resource, signal } from '@angular/core';

import { toIsoDate, weekDays } from '../../../core/utils/date.utils';
import { TaskRepository } from '../data/task.repository';
import { DayItem, DayProgress } from '../model/task.model';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly repository = inject(TaskRepository);
  private readonly day = signal(toIsoDate(new Date()));
  private readonly week = computed(() => weekDays(this.day()));

  private readonly items = resource({
    params: () => this.day(),
    loader: ({ params }) => this.repository.listForDay(params),
    defaultValue: [] as DayItem[],
  });
  private readonly markedDays = resource({
    params: () => this.week(),
    loader: ({ params }) => this.repository.datesWithItems(params[0], params[6]),
    defaultValue: [] as string[],
  });

  readonly selectedDay = this.day.asReadonly();
  readonly daysWithItems = computed(() => new Set(this.markedDays.value()));
  readonly dayItems = this.items.value;
  readonly progress = computed<DayProgress>(() => {
    const total = this.dayItems().length;
    const done = this.dayItems().filter((item) => item.done).length;
    return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
  });

  selectDay(day: string): void {
    this.day.set(day);
  }

  // Mise à jour immédiate de l'écran, puis enregistrement
  toggle(id: string): void {
    const item = this.dayItems().find((dayItem) => dayItem.id === id);
    if (!item) return;
    this.items.update((items) => items.map((dayItem) => (dayItem.id === id ? { ...dayItem, done: !item.done } : dayItem)));
    void this.repository.setDone(id, !item.done);
  }
}
