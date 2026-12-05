import { ApplicationConfig, LOCALE_ID, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { environment } from '../environments/environment';
import {  withInterceptors } from '@angular/common/http';
import { authInterceptor } from '../app/interceptors/auth.interceptor'

// Calendario
import { provideCalendar, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';

// Keycloak Standalone API
import { 
  provideKeycloak, 
  withAutoRefreshToken, 
  AutoRefreshTokenService, 
  UserActivityService 
} from 'keycloak-angular';

registerLocaleData(localeEs);

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),
    provideZoneChangeDetection({ eventCoalescing: true }),
    { provide: LOCALE_ID, useValue: 'es' },
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()), 

    provideKeycloak({
      config: {
          url: environment.keycloak.url,    // <--- Cero hardcode
          realm: environment.keycloak.realm,
          clientId: environment.keycloak.clientId
        },
initOptions: {
  onLoad: 'check-sso',
  // Comenta la línea del silentCheck para que no recargue la app en el arranque
  // silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
  checkLoginIframe: false
},
      features: [
        withAutoRefreshToken() 
      ],
      // ESTOS PROVIDERS SON LOS QUE FALTABAN:
      providers: [
        AutoRefreshTokenService,
        UserActivityService
      ]
    }),

    provideCalendar({ provide: DateAdapter, useFactory: adapterFactory })
  ]
};