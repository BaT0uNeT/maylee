import { Injectable, computed, signal } from '@angular/core';

import { toIsoDate } from '../../../core/utils/date.utils';
import { MOCK_ITEMS } from '../constants/mock-items.constants';
import { DayItem, DayProgress } from '../model/task.model';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly items = signal<DayItem[]>(MOCK_ITEMS);
  private readonly day = signal(toIsoDate(new Date()));

  readonly selectedDay = this.day.asReadonly();
  readonly daysWithItems = computed(() => new Set(this.items().map((item) => item.date)));
  readonly dayItems = computed(() => this.items().filter((item) => item.date === this.selectedDay()));
  readonly progress = computed<DayProgress>(() => {
    const total = this.dayItems().length;
    const done = this.dayItems().filter((item) => item.done).length;
    return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
  });

  selectDay(day: string): void {
    this.day.set(day);
  }

  toggle(id: string): void {
    this.items.update((items) => items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  }
}
