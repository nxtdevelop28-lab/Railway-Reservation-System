import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

import { authInterceptor } from './interceptors/auth-interceptor';

export const appConfig: ApplicationConfig = {

  providers: [

    // The components assign plain fields after HTTP calls, so they need zone.js to re-render.
    provideZoneChangeDetection(),

    provideHttpClient(
      withInterceptors([authInterceptor])
    ),

    provideRouter(routes)

  ]

};
