import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedService {
  private employeeSource = new BehaviorSubject<any[]>([]);
  currentEmployees$ = this.employeeSource.asObservable();

  // Set employees
  setEmployees(employees: any[]) {
    console.log('empp',employees);
    this.employeeSource.next(employees);
  }

  // Optionally get current value
  getEmployees(): any[] {
    return this.employeeSource.getValue();
  }
}
