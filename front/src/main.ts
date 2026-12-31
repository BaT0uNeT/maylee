import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID, isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { PreloadAllModules, RouteReuseStrategy, provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { Capacitor } from '@capacitor/core';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { APP_LOCALE } from './app/core/constants/locale.constants';
import { authInterceptor } from './app/core/interceptors/auth.interceptor';
import { saveErrorInterceptor } from './app/core/interceptors/save-error.interceptor';
import { timeoutInterceptor } from './app/core/interceptors/timeout.interceptor';

registerLocaleData(localeFr);

void bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: LOCALE_ID, useValue: APP_LOCALE },
    provideHttpClient(withInterceptors([authInterceptor, saveErrorInterceptor, timeoutInterceptor])),
    provideIonicAngular({ useSetInputAPI: true }),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
    // Appli web seulement : l'APK a ses fichiers sur place et ses propres mises à jour
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode() && !Capacitor.isNativePlatform() }),
  ],
});
