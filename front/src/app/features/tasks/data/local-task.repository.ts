import { Injectable } from '@angular/core';

import { DayItem } from '../model/task.model';
import { dayItems } from '../utils/day-items.utils';
import { TaskDatabase } from './task.database';
import { TaskRepository } from './task.repository';

// Données stockées sur l'appareil (IndexedDB), sans back-end
@Injectable()
export class LocalTaskRepository extends TaskRepository {
  private readonly db = new TaskDatabase();

  async listForDay(day: string): Promise<DayItem[]> {
    return dayItems(await this.db.tasks.where('date').equals(day).toArray(), day);
  }

  async datesWithItems(from: string, to: string): Promise<string[]> {
    return (await this.db.tasks.where('date').between(from, to, true, true).uniqueKeys()) as string[];
  }

  async setDone(id: string, done: boolean): Promise<void> {
    await this.db.tasks.update(id, { done });
  }
}
