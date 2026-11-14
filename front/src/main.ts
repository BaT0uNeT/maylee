import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID, inject, provideAppInitializer } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { PreloadAllModules, RouteReuseStrategy, provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { APP_LOCALE } from './app/core/constants/locale.constants';
import { LocalTaskRepository } from './app/features/tasks/data/local-task.repository';
import { TaskRepository } from './app/features/tasks/data/task.repository';
import { CategoryStore } from './app/features/tasks/state/category.store';

registerLocaleData(localeFr);

void bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: LOCALE_ID, useValue: APP_LOCALE },
    { provide: TaskRepository, useClass: LocalTaskRepository },
    provideAppInitializer(() => inject(CategoryStore).load()),
    provideIonicAngular({ useSetInputAPI: true }),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
  ],
});
