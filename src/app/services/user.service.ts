import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

// Define the User interface
interface User {
  id: string;
  role: string;
  name: string;
  userName: string;
  userRole: string;
  projectName:string;
  projectId:string;
  loginTime?: number; // Optional to store the login timestamp
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private userSubject = new BehaviorSubject<any>({ role: 'Guest', name: 'Guest',userName:'Guest' });
  user$ = this.userSubject.asObservable();
  private readonly SESSION_EXPIRY_TIME = 30 * 60 * 1000;


  private userRoleSubject = new BehaviorSubject<string | null>(null);
  userRole$ = this.userRoleSubject.asObservable();

  constructor() {
    this.loadUser(); // Load user data when the service is initialized
  }
  setUserRole(role: string): void {
    //console.log('rolsss',role)
    this.userRoleSubject.next(role);
  }

  getUserRole(): string | null {
    return this.userRoleSubject.value;
  }
  // Update the user information
  setUser(user: User) {
    this.userSubject.next(user); // Update the BehaviorSubject
    sessionStorage.setItem('user', JSON.stringify(user)); // Store in sessionStorage
  }

  loadUser() {
    const user = JSON.parse(sessionStorage.getItem('user') || '{"role": "Guest", "name": "Guest","userName":"Guest"}');
    this.userSubject.next(user); // Set the user in the BehaviorSubject
  }

  // Clear user data on logout
  clearUser() {
    this.userSubject.next({ role: 'Guest', name: 'Guest' , userName:'Guest'});
    sessionStorage.removeItem('user');
  }

  getUserId(): string {
    const user = JSON.parse(sessionStorage.getItem('user') || '{"role": "Guest", "name": "Guest"}');
    return user.id || '';
  }

  // Get user data from sessionStorage
  getUserFromSession(): User {
    const user = JSON.parse(sessionStorage.getItem('user') || '{"role": "Guest", "name": "Guest", "userRole": "Guest", "id": ""}');
    return user;
  }

  //  isSessionExpired(user: User): boolean {
  //   if (!user.loginTime) return true;
  //   const currentTime = Date.now();
  //   return (currentTime - user.loginTime) > this.SESSION_EXPIRY_TIME; // Compare with expiry time
  // }
}
