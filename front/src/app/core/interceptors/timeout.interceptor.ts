import { HttpInterceptorFn } from '@angular/common/http';

import { REQUEST_TIMEOUT } from '../constants/http.constants';

// Une requête trop longue échoue comme si le serveur était injoignable (statut 0)
export const timeoutInterceptor: HttpInterceptorFn = (request, next) => next(request.clone({ timeout: REQUEST_TIMEOUT }));
