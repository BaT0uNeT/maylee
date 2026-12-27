import { inject } from '@angular/core';
import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './core/guards/auth.guards';
import { CategoryStore } from './features/tasks/state/category.store';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/login/pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'tasks',
    canActivate: [authGuard],
    // Catégories du compte, chargées avant d'afficher les tâches
    resolve: { categories: () => inject(CategoryStore).load() },
    loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.TASKS_ROUTES),
  },
  {
    path: 'shopping',
    canActivate: [authGuard],
    loadChildren: () => import('./features/shopping/shopping.routes').then((m) => m.SHOPPING_ROUTES),
  },
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  { path: '**', redirectTo: 'tasks' },
];
