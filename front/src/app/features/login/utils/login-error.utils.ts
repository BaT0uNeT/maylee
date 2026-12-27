import { HttpErrorResponse } from '@angular/common/http';

import { ERROR_FIELDS } from '../constants/login.constants';
import { LoginError } from '../model/login.model';

export function toLoginError(error: unknown): LoginError {
  if (error instanceof HttpErrorResponse) {
    const field = ERROR_FIELDS[error.status];
    if (field) return { field, message: (error.error as { detail: string }).detail };
    if (error.status === 0) return { message: 'Serveur injoignable. Vérifie ta connexion, puis réessaie.' };
  }
  return { message: 'Une erreur est survenue. Réessaie.' };
}
