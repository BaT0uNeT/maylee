import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { SHOPPING_LISTS_URL } from '@core/constants/api.constants';
import { CURRENT_LIST_KEY } from '../constants/shopping-list.constants';
import { ShoppingList } from '../model/shopping-list.model';

@Injectable({ providedIn: 'root' })
export class ShoppingListService {
  private readonly http = inject(HttpClient);

  // Dernière liste ouverte, gardée sur l'appareil
  private readonly state = signal(localStorage.getItem(CURRENT_LIST_KEY));
  readonly currentId = this.state.asReadonly();

  list(): Promise<ShoppingList[]> {
    return firstValueFrom(this.http.get<ShoppingList[]>(SHOPPING_LISTS_URL));
  }

  create(name: string): Promise<ShoppingList> {
    return firstValueFrom(this.http.post<ShoppingList>(SHOPPING_LISTS_URL, { name }));
  }

  rename(id: string, name: string): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${SHOPPING_LISTS_URL}/${id}`, { name }));
  }

  delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${SHOPPING_LISTS_URL}/${id}`));
  }

  open(id: string): void {
    localStorage.setItem(CURRENT_LIST_KEY, id);
    this.state.set(id);
  }
}
