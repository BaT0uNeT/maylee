import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { SHOPPING_LISTS_URL } from '@core/constants/api.constants';
import { CURRENT_LIST_KEY, OPENED_WEEK_KEY } from '../constants/shopping-list.constants';
import { ShoppingList } from '../model/shopping-list.model';

@Injectable({ providedIn: 'root' })
export class ShoppingListService {
  private readonly http = inject(HttpClient);

  // Dernière liste ouverte, gardée sur l'appareil
  private readonly state = signal(localStorage.getItem(CURRENT_LIST_KEY));
  readonly currentId = this.state.asReadonly();

  async list(): Promise<ShoppingList[]> {
    const lists = await firstValueFrom(this.http.get<ShoppingList[]>(SHOPPING_LISTS_URL));
    this.openNewWeek(lists);
    return lists;
  }

  // Liste cachée, qui contient les articles par défaut du compte
  findDefault(): Promise<ShoppingList> {
    return firstValueFrom(this.http.get<ShoppingList>(`${SHOPPING_LISTS_URL}/default`));
  }

  create(name: string, withDefaults: boolean): Promise<ShoppingList> {
    return firstValueFrom(this.http.post<ShoppingList>(SHOPPING_LISTS_URL, { name }, { params: { withDefaults } }));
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

  // La liste d'une nouvelle semaine s'ouvre une seule fois ; comparer les semaines évite de rouvrir une ancienne si elle est supprimée
  private openNewWeek(lists: ShoppingList[]): void {
    const latest = lists.filter(({ weekId }) => weekId).at(-1);
    if (!latest?.weekId || latest.weekId <= (localStorage.getItem(OPENED_WEEK_KEY) ?? '')) return;
    localStorage.setItem(OPENED_WEEK_KEY, latest.weekId);
    this.open(latest.id);
  }
}
