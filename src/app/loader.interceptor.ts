import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent
} from '@angular/common/http';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, finalize } from 'rxjs';

export const loaderInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const spinner = inject(NgxSpinnerService);

  // ✅ Define API URLs you want to exclude from spinner
  const excludedUrls = [
    '/login', // replace with your actual login endpoint    
    '/ipa',
    '/ipc',
    '/wcc',
    '/wcc-ipc'
  ];

  // ✅ If the request URL matches an excluded one, skip the spinner
  const shouldSkip = excludedUrls.some(url => req.url.includes(url));

  if (!shouldSkip) {
    spinner.show();
  }

  return next(req).pipe(
    finalize(() => {
     
      if (!shouldSkip) {
        spinner.hide();
      }
    })
  );
};
