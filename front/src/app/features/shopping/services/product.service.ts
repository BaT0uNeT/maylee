import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { SHOPPING_PRODUCTS_URL } from '@core/constants/api.constants';
import { Product } from '../model/product.model';

// Produits à suggérer : communs à tous et ceux du compte connecté
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  list(): Promise<Product[]> {
    return firstValueFrom(this.http.get<Product[]>(SHOPPING_PRODUCTS_URL));
  }
}
