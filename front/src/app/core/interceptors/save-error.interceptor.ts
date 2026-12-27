import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';

import { AUTH_URL } from '../constants/api.constants';
import { ToastService } from '../services/toast.service';

// Prévient dès qu'un enregistrement échoue ; la connexion affiche ses erreurs elle-même
export const saveErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const toasts = inject(ToastService);
  if (request.method === 'GET' || request.url.startsWith(AUTH_URL)) return next(request);

  return next(request).pipe(
    tap({
      error: ({ status }: HttpErrorResponse) => {
        // 401 : l'appli retourne à la connexion (authInterceptor)
        if (status === 401) return;
        const reason = status === 0 ? 'Serveur injoignable' : 'Une erreur est survenue';
        void toasts.error(`${reason} : modification non enregistrée.`);
      },
    }),
  );
};
