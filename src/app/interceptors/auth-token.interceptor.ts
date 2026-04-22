import { HttpInterceptorFn } from '@angular/common/http';
import { auth } from '../utils';
import { tap } from 'rxjs';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = sessionStorage.getItem(auth.tdcmToken);
  const router = inject(Router);
  let headers: any = {
    Authorization: `Bearer ${token}`,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE',
    'Access-Control-Allow-Headers': 'Content-Type, x-requested-with',
  };
  if (!(req.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const authReq = req.clone({
    setHeaders: headers,
  });
  // return next(authReq).pipe(
  //   tap({
  //     error: (error) => {
  //       if (error.status === 404) {
  //         router.navigate(['/app-error404']); 
  //       }
  //     },
  //   })
  // );
  return next(authReq);
};
