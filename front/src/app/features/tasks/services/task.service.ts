import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { TASKS_URL } from '@core/constants/api.constants';
import { DayItem, NewTask, Task } from '../model/task.model';

// Tâches du compte connecté, dans l'API
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);

  // Dans l'ordre choisi ; pas encore de tâche répétée dans l'API
  async listForDay(day: string): Promise<DayItem[]> {
    const tasks = await firstValueFrom(this.http.get<Task[]>(TASKS_URL, { params: { day } }));
    return tasks.map((task) => ({ ...task, repeats: false }));
  }

  // Jours de l'intervalle [from, to] qui ont au moins une tâche
  listDates(from: string, to: string): Promise<string[]> {
    return firstValueFrom(this.http.get<string[]>(`${TASKS_URL}/dates`, { params: { from, to } }));
  }

  // Tâches non terminées, à partir du jour `from`
  listPending(from: string): Promise<Task[]> {
    return firstValueFrom(this.http.get<Task[]>(`${TASKS_URL}/pending`, { params: { from } }));
  }

  create(task: NewTask): Promise<Task> {
    return firstValueFrom(this.http.post<Task>(TASKS_URL, task));
  }

  update(id: string, task: NewTask): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${TASKS_URL}/${id}`, task));
  }

  setDone(id: string, done: boolean): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${TASKS_URL}/${id}/done`, { done }));
  }

  delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${TASKS_URL}/${id}`));
  }

  // `ids` : toutes les tâches du jour, dans le nouvel ordre
  reorder(ids: string[]): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${TASKS_URL}/order`, { ids }));
  }
}
