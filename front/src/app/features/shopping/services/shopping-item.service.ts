import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { SHOPPING_ITEMS_URL } from '@core/constants/api.constants';
import { NewShoppingItem, ShoppingItem, ShoppingItemChanges } from '../model/shopping-item.model';

// Articles des listes de courses, dans l'API
@Injectable({ providedIn: 'root' })
export class ShoppingItemService {
  private readonly http = inject(HttpClient);

  list(listId: string): Promise<ShoppingItem[]> {
    return firstValueFrom(this.http.get<ShoppingItem[]>(SHOPPING_ITEMS_URL, { params: { listId } }));
  }

  create(listId: string, item: NewShoppingItem): Promise<ShoppingItem> {
    return firstValueFrom(this.http.post<ShoppingItem>(SHOPPING_ITEMS_URL, item, { params: { listId } }));
  }

  update(id: string, changes: ShoppingItemChanges): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${SHOPPING_ITEMS_URL}/${id}`, changes));
  }

  setChecked(id: string, checked: boolean): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${SHOPPING_ITEMS_URL}/${id}/checked`, { checked }));
  }

  delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${SHOPPING_ITEMS_URL}/${id}`));
  }
}
