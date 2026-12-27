import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { CATEGORIES_URL } from '@core/constants/api.constants';
import { Category, NewCategory } from '../model/task.model';

// Catégories du compte connecté, dans l'API
@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);

  // Dans l'ordre choisi
  list(): Promise<Category[]> {
    return firstValueFrom(this.http.get<Category[]>(CATEGORIES_URL));
  }

  // Nombre de tâches par id de catégorie (catégories sans tâche absentes)
  taskCounts(): Promise<Record<string, number>> {
    return firstValueFrom(this.http.get<Record<string, number>>(`${CATEGORIES_URL}/task-counts`));
  }

  create(category: NewCategory): Promise<Category> {
    return firstValueFrom(this.http.post<Category>(CATEGORIES_URL, category));
  }

  update(id: string, category: NewCategory): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${CATEGORIES_URL}/${id}`, category));
  }

  // Les tâches de la catégorie passent dans `replacementId`
  delete(id: string, replacementId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${CATEGORIES_URL}/${id}`, { params: { replacementId } }));
  }

  // `id` devient la seule catégorie par défaut ; sans `id`, plus aucune
  setDefault(id?: string): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${CATEGORIES_URL}/default`, { id }));
  }

  // `ids` : toutes les catégories, dans le nouvel ordre
  reorder(ids: string[]): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${CATEGORIES_URL}/order`, { ids }));
  }
}
