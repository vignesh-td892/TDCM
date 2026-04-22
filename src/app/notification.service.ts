import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor() { }

   private _notificationCount = new BehaviorSubject<number>(0);
  notificationCount$ = this._notificationCount.asObservable();

  updateCount(count: any) {
    this._notificationCount.next(count);
  }
}
