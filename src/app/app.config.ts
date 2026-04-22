import { ApplicationConfig } from '@angular/core';
import { provideRouter, withHashLocation, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { provideToastr } from 'ngx-toastr';
import {provideAnimations} from '@angular/platform-browser/animations';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptors } from '@angular/common/http';
import { authTokenInterceptor } from './interceptors/auth-token.interceptor';
import { NgxSpinnerModule } from 'ngx-spinner';
import { importProvidersFrom } from '@angular/core';
import { loaderInterceptor } from './loader.interceptor';
import { DatePipe } from '@angular/common';
import { NgxOrgChartModule } from 'ngx-org-chart';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes,withHashLocation(),
   withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled'
      })),
    provideAnimations(),
    importProvidersFrom(NgxSpinnerModule.forRoot({ type: 'timer' })),
    importProvidersFrom(NgxOrgChartModule),
    provideHttpClient(withInterceptors([authTokenInterceptor,loaderInterceptor])),
    provideToastr({
      positionClass:'toast-top-right',
      closeButton: true, // Show close button
      timeOut: 10000, // 10 seconds timeout
      // positionClass: 'toast-bottom-right', // Position the toast
      preventDuplicates: true,
      enableHtml: true,
      toastClass: 'ngx-toastr', // Default class
      progressBar: true, // Show a progress bar
      progressAnimation: 'decreasing', // Progress bar animation
      tapToDismiss: true,
      newestOnTop: true,
      easeTime: 300,
    }),
    DatePipe
    // provideAnimationsAsync(),
  ]
};
