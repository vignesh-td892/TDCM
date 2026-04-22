// loading.service.ts
import { Injectable } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, NavigationError } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();
  private activeRequests = 0;

  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.loadingSubject.next(true); // Show loader on route change

        // Simulate a timeout delay of 4 seconds to keep the loader visible
        setTimeout(() => {
          this.loadingSubject.next(false); // Hide loader after 4 seconds
        }, 1000);
      } else if (event instanceof NavigationEnd || event instanceof NavigationError) {
        // Keep the loader visible during the route loading process for the full 4 seconds
      }
    });
    
  }

  // show() {
  //   this.loadingSubject.next(true);
  // }

  // hide() {
  //   this.loadingSubject.next(false);
  // }

  show() {
    if (this.activeRequests === 0) {
      this.loadingSubject.next(true); // Show loader if no active requests
    }
    this.activeRequests++;
  }

  hide() {
    if (this.activeRequests > 0) {
      this.activeRequests--;
      if (this.activeRequests === 0) {
        this.loadingSubject.next(false); // Hide loader when all requests are done
      }
    }
  }

}
