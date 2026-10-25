import { Injectable, computed, signal } from '@angular/core';

import { toIsoDate } from '../../../core/utils/date.utils';
import { MOCK_ITEMS } from '../constants/mock-items.constants';
import { DayItem } from '../model/task.model';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly items = signal<DayItem[]>(MOCK_ITEMS);

  readonly selectedDay = signal(toIsoDate(new Date())).asReadonly();
  readonly dayItems = computed(() => this.items().filter((item) => item.date === this.selectedDay()));
}
