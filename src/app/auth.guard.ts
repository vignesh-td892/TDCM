import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router); // Use the `inject` function to get the Router instance

  // Check for a valid token in sessionStorage
  const token = sessionStorage.getItem('tdcmAuth');
  if (token) {
    return true; // Allow access if the token exists
  }

  // Redirect to login if the user is not authenticated
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

