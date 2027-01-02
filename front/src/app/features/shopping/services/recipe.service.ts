import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ADMIN_URL } from '@core/constants/api.constants';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly http = inject(HttpClient);

  // Réservé aux admins ; les nouvelles recettes arrivent quelques minutes plus tard
  refresh(): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${ADMIN_URL}/recipes/refresh`, null));
  }
}
