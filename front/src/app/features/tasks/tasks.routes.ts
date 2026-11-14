import { Routes } from '@angular/router';

export const TASKS_ROUTES: Routes = [
  {
    path: 'day',
    loadComponent: () => import('./pages/day/day.page').then((m) => m.DayPage),
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./pages/edit-task/edit-task.page').then((m) => m.EditTaskPage),
  },
  {
    path: 'categories',
    loadComponent: () => import('./pages/categories/categories.page').then((m) => m.CategoriesPage),
  },
  { path: '', redirectTo: 'day', pathMatch: 'full' },
];
