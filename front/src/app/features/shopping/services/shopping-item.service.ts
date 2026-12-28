import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { SHOPPING_ITEMS_URL } from '@core/constants/api.constants';
import { NewShoppingItem, ShoppingItem } from '../model/shopping-item.model';

// Liste de courses du compte connecté, dans l'API
@Injectable({ providedIn: 'root' })
export class ShoppingItemService {
  private readonly http = inject(HttpClient);

  list(): Promise<ShoppingItem[]> {
    return firstValueFrom(this.http.get<ShoppingItem[]>(SHOPPING_ITEMS_URL));
  }

  create(item: NewShoppingItem): Promise<ShoppingItem> {
    return firstValueFrom(this.http.post<ShoppingItem>(SHOPPING_ITEMS_URL, item));
  }

  setChecked(id: string, checked: boolean): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${SHOPPING_ITEMS_URL}/${id}/checked`, { checked }));
  }

  delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${SHOPPING_ITEMS_URL}/${id}`));
  }

  // Vide le panier
  deleteChecked(): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${SHOPPING_ITEMS_URL}/checked`));
  }
}
