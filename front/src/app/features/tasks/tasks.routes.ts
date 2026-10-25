import { Routes } from '@angular/router';

export const TASKS_ROUTES: Routes = [
  {
    path: 'today',
    loadComponent: () => import('./pages/today/today.page').then((m) => m.TodayPage),
  },
  { path: '', redirectTo: 'today', pathMatch: 'full' },
];
