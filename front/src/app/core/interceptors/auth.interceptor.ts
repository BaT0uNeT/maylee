import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';

import { AuthService } from '../services/auth.service';

// Joint le jeton à chaque appel : l'API sait ainsi qui fait la demande
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  if (!token) return next(request);

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    tap({
      error: (error: HttpErrorResponse) => {
        // Jeton refusé, sauf si l'on a changé de compte entre-temps : l'appli repart de la connexion, sans feuille ouverte
        if (error.status !== 401 || auth.token() !== token) return;
        auth.forgetToken();
        window.location.assign('/login');
      },
    }),
  );
};
