import { Routes } from '@angular/router';

export const TASKS_ROUTES: Routes = [
  {
    path: 'day',
    loadComponent: () => import('./pages/day/day.page').then((m) => m.DayPage),
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings.page').then((m) => m.SettingsPage),
  },
  { path: '', redirectTo: 'day', pathMatch: 'full' },
];
