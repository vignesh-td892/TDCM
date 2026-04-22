import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http: HttpClient) { }

  // login(email: string, password: string) {
  //   return this.http.post<{ token: string }>('/Account/Login', {email, password}).pipe(
  //     tap(response => {
  //       if(response.token) {
  //         localStorage.setItem('authToken', response.token)
  //       }
  //       //console.log(response.token)
  //     })
  //   )
  // }

  // getAuthToken() {
  //   return localStorage.getItem('authToken')
  // }

  ngOnInit() {}
}
