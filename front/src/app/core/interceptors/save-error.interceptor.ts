import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';

import { ADMIN_URL, AUTH_URL } from '../constants/api.constants';
import { ToastService } from '../services/toast.service';

// Prévient dès qu'un enregistrement échoue ; la connexion et l'administration affichent leurs erreurs elles-mêmes
export const saveErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const toasts = inject(ToastService);
  const showsItsErrors = [ADMIN_URL, AUTH_URL].some((url) => request.url.startsWith(url));
  if (request.method === 'GET' || showsItsErrors) return next(request);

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
