import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { CATEGORIES_URL, TASKS_URL } from '@core/constants/api.constants';
import { Category, DayItem, NewTask, Task } from '../model/task.model';
import { TaskRepository } from './task.repository';

// Tâches et catégories du compte connecté, dans l'API
@Injectable()
export class HttpTaskRepository extends TaskRepository {
  private readonly http = inject(HttpClient);

  // Pas encore de tâche répétée dans l'API
  async listForDay(day: string): Promise<DayItem[]> {
    const tasks = await firstValueFrom(this.http.get<Task[]>(TASKS_URL, { params: { day } }));
    return tasks.map((task) => ({ ...task, repeats: false }));
  }

  datesWithItems(from: string, to: string): Promise<string[]> {
    return firstValueFrom(this.http.get<string[]>(`${TASKS_URL}/dates`, { params: { from, to } }));
  }

  listPending(from: string): Promise<Task[]> {
    return firstValueFrom(this.http.get<Task[]>(`${TASKS_URL}/pending`, { params: { from } }));
  }

  async createTask(task: NewTask): Promise<void> {
    await firstValueFrom(this.http.post(TASKS_URL, task));
  }

  updateTask(id: string, task: NewTask): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${TASKS_URL}/${id}`, task));
  }

  setDone(id: string, done: boolean): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${TASKS_URL}/${id}/done`, { done }));
  }

  deleteTask(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${TASKS_URL}/${id}`));
  }

  reorderDay(ids: string[]): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${TASKS_URL}/order`, { ids }));
  }

  listCategories(): Promise<Category[]> {
    return firstValueFrom(this.http.get<Category[]>(CATEGORIES_URL));
  }

  createCategory(category: Pick<Category, 'label' | 'color'>): Promise<Category> {
    return firstValueFrom(this.http.post<Category>(CATEGORIES_URL, category));
  }

  updateCategory(id: string, changes: Pick<Category, 'label' | 'color'>): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${CATEGORIES_URL}/${id}`, changes));
  }

  deleteCategory(id: string, replacementId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${CATEGORIES_URL}/${id}`, { params: { replacementId } }));
  }

  setDefaultCategory(id?: string): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${CATEGORIES_URL}/default`, { id }));
  }

  reorderCategories(ids: string[]): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${CATEGORIES_URL}/order`, { ids }));
  }

  countTasksByCategory(): Promise<Record<string, number>> {
    return firstValueFrom(this.http.get<Record<string, number>>(`${CATEGORIES_URL}/task-counts`));
  }
}
