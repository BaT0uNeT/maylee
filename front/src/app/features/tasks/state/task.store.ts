import { Injectable, computed, inject, linkedSignal, resource, signal } from '@angular/core';

import { AuthService } from '@core/services/auth.service';
import { moveInArray } from '@core/utils/array.utils';
import { addDays, todayIso, weekDays } from '@core/utils/date.utils';
import { TaskRepository } from '../data/task.repository';
import { DayItem, DayProgress, NewTask } from '../model/task.model';
import { ReminderService } from '../services/reminder.service';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly auth = inject(AuthService);
  private readonly repository = inject(TaskRepository);
  private readonly reminders = inject(ReminderService);
  private readonly day = signal(todayIso());
  private readonly weekStart = linkedSignal(() => weekDays(this.day())[0]);
  private readonly week = computed(() => weekDays(this.weekStart()));

  // Sans compte connecté, rien n'est chargé et les tâches du compte précédent sont oubliées
  private readonly items = resource({
    params: () => (this.auth.token() ? this.day() : undefined),
    loader: ({ params }) => this.repository.listForDay(params),
    defaultValue: [] as DayItem[],
  });
  private readonly markedDays = resource({
    params: () => (this.auth.token() ? this.week() : undefined),
    loader: ({ params }) => this.repository.datesWithItems(params[0], params[6]),
    defaultValue: [] as string[],
  });

  readonly selectedDay = this.day.asReadonly();
  readonly shownWeek = this.week;
  readonly daysWithItems = computed(() => new Set(this.markedDays.value()));
  readonly dayItems = this.items.value;
  readonly dayLoading = this.items.isLoading;
  readonly progress = computed<DayProgress>(() => {
    const total = this.dayItems().length;
    const done = this.dayItems().filter((item) => item.done).length;
    return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
  });

  selectDay(day: string): void {
    this.day.set(day);
  }

  changeWeek(weeks: number): void {
    this.weekStart.update((start) => addDays(start, weeks * 7));
  }

  datesWithItems(from: string, to: string): Promise<string[]> {
    return this.repository.datesWithItems(from, to);
  }

  async createTask(task: NewTask): Promise<void> {
    await this.repository.createTask(task);
    this.reload();
  }

  async updateTask(id: string, task: NewTask): Promise<void> {
    await this.repository.updateTask(id, task);
    this.reload();
  }

  async deleteTask(id: string): Promise<void> {
    await this.repository.deleteTask(id);
    this.reload();
  }

  // Mise à jour immédiate de l'écran, puis enregistrement de l'ordre du jour
  moveItem(from: number, to: number): void {
    this.items.update((items) => moveInArray(items, from, to));
    void this.repository.reorderDay(this.dayItems().map((item) => item.id));
  }

  // Mise à jour immédiate de l'écran, puis enregistrement
  toggle(id: string): void {
    const item = this.dayItems().find((dayItem) => dayItem.id === id);
    if (!item) return;
    this.items.update((items) => items.map((dayItem) => (dayItem.id === id ? { ...dayItem, done: !item.done } : dayItem)));
    void this.repository.setDone(id, !item.done).then(() => this.reminders.sync());
  }

  // Mise à jour immédiate de l'écran ; la base est déjà à jour (suppression d'une catégorie)
  replaceCategory(from: string, to: string): void {
    this.items.update((items) => items.map((item) => (item.categoryId === from ? { ...item, categoryId: to } : item)));
  }

  private reload(): void {
    this.items.reload();
    this.markedDays.reload();
    this.reminders.sync();
  }
}
