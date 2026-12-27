import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { PreloadAllModules, RouteReuseStrategy, provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { APP_LOCALE } from './app/core/constants/locale.constants';
import { authInterceptor } from './app/core/interceptors/auth.interceptor';
import { HttpTaskRepository } from './app/features/tasks/data/http-task.repository';
import { TaskRepository } from './app/features/tasks/data/task.repository';

registerLocaleData(localeFr);

void bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: LOCALE_ID, useValue: APP_LOCALE },
    { provide: TaskRepository, useClass: HttpTaskRepository },
    provideHttpClient(withInterceptors([authInterceptor])),
    provideIonicAngular({ useSetInputAPI: true }),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
  ],
});
