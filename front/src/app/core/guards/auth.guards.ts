import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

// Écrans de l'appli : sans compte, on arrive sur la connexion
export const authGuard: CanActivateFn = () => !!inject(AuthService).token() || inject(Router).parseUrl('/login');

// Écran de connexion : inutile quand on est déjà connecté (bouton retour, par exemple)
export const guestGuard: CanActivateFn = () => !inject(AuthService).token() || inject(Router).parseUrl('/shopping');
