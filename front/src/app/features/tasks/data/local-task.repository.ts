import { Injectable } from '@angular/core';

import { Category, DayItem, NewTask, Task } from '../model/task.model';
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

  async listReminders(from: string): Promise<Task[]> {
    return this.db.tasks
      .where('date')
      .aboveOrEqual(from)
      .filter((task) => task.reminder && !task.done)
      .toArray();
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.db.tasks.get(id);
  }

  async createTask(task: NewTask): Promise<void> {
    const order = await this.nextOrder(task.date);
    await this.db.tasks.add({ ...task, id: crypto.randomUUID(), done: false, order, createdAt: new Date().toISOString() });
  }

  async updateTask(id: string, task: NewTask): Promise<void> {
    const current = await this.db.tasks.get(id);
    const moved = current !== undefined && current.date !== task.date;
    await this.db.tasks.update(id, moved ? { ...task, order: await this.nextOrder(task.date) } : task);
  }

  async setDone(id: string, done: boolean): Promise<void> {
    await this.db.tasks.update(id, { done });
  }

  async deleteTask(id: string): Promise<void> {
    await this.db.tasks.delete(id);
  }

  // `ids` = tâches du jour dans le nouvel ordre ; la position dans le tableau devient `order`.
  // Ex. ['b', 'a', 'c'] → b.order = 0, a.order = 1, c.order = 2.
  // bulkUpdate : une seule écriture pour tout le lot ({ key: id de la tâche, changes: champs à modifier }).
  async reorderDay(ids: string[]): Promise<void> {
    await this.db.tasks.bulkUpdate(ids.map((id, order) => ({ key: id, changes: { order } })));
  }

  async listCategories(): Promise<Category[]> {
    return this.db.categories.toCollection().sortBy('order');
  }

  async createCategory({ label, color }: Pick<Category, 'label' | 'color'>): Promise<Category> {
    const orders = (await this.db.categories.toArray()).map((category) => category.order);
    const category = { id: crypto.randomUUID(), label, color, order: Math.max(-1, ...orders) + 1 };
    await this.db.categories.add(category);
    return category;
  }

  async updateCategory(id: string, changes: Pick<Category, 'label' | 'color'>): Promise<void> {
    await this.db.categories.update(id, changes);
  }

  async deleteCategory(id: string, replacementId: string): Promise<void> {
    await this.db.transaction('rw', this.db.tasks, this.db.categories, async () => {
      await this.db.tasks.filter((task) => task.categoryId === id).modify({ categoryId: replacementId });
      await this.db.categories.delete(id);
    });
  }

  async setDefaultCategory(id?: string): Promise<void> {
    await this.db.transaction('rw', this.db.categories, async () => {
      await this.db.categories.toCollection().modify({ isDefault: false });
      if (id) await this.db.categories.update(id, { isDefault: true });
    });
  }

  async reorderCategories(ids: string[]): Promise<void> {
    await this.db.categories.bulkUpdate(ids.map((id, order) => ({ key: id, changes: { order } })));
  }

  async countTasksByCategory(): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    await this.db.tasks.each(({ categoryId }) => (counts[categoryId] = (counts[categoryId] ?? 0) + 1));
    return counts;
  }

  // Position d'une tâche ajoutée en fin de journée : plus grand `order` du jour + 1.
  // Ex. orders [0, 1, 4] → 5 ; jour vide → Math.max(-1) + 1 = 0.
  private async nextOrder(day: string): Promise<number> {
    const sameDay = await this.db.tasks.where('date').equals(day).toArray();
    return Math.max(-1, ...sameDay.map((task) => task.order)) + 1;
  }
}
