import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { PRODUCTS_URL } from '@core/constants/api.constants';

// Produits à suggérer : communs à tous et ceux du compte connecté
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  listNames(): Promise<string[]> {
    return firstValueFrom(this.http.get<string[]>(PRODUCTS_URL));
  }
}
