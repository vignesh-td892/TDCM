import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { NgxSpinnerService } from 'ngx-spinner'; // Import NgxSpinnerService
import { environment } from '../environment/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(
    private http: HttpClient,
    private spinner: NgxSpinnerService, // Inject NgxSpinnerService
    private router: Router,
  ) { }

  // GET API
  getApi(params: any, api: string): Observable<any> {
    this.spinner.show(); // Show spinner before API call
    return this.http
      .get<any>(environment.baseUrl + api, { params: params })
      .pipe(
        tap(response => {
          console.log('API Response:', response);
        }),
        catchError((error) => {
          this.handleError(error);
          return throwError(error);
        }),
        tap(() => this.spinner.hide()) // Hide spinner after API call
      );
  }

  // POST API
  postApi(params: any, api: string): Observable<any> {
    this.spinner.show(); // Show spinner before API call
    console.log(params)
    return this.http.post(environment.baseUrl + api, params).pipe(
      tap((response: any) => console.log('API Response:', response)),
      catchError((error) => {
        this.handleError(error);
        return throwError(() => error);
      }),
      tap(() => this.spinner.hide()) // Hide spinner after API call
    );
  }

    postApi2(params: any, api: string): Observable<any> {
    this.spinner.show(); // Show spinner before API call
    return this.http.post(environment.baseUrl + api, params).pipe(
      tap((response: any) => console.log('API Response:', response)),
      catchError((error) => {
        this.handleError(error);
        return throwError(() => error);
      }),
      tap(() => this.spinner.hide()) // Hide spinner after API call
    );
  }

  // POST API with body and params
  postApiCustom(params: any, bodyObj: any, api: string): Observable<any> {
    this.spinner.show(); // Show spinner before API call
    return this.http
      .post(environment.baseUrl + api, bodyObj, { params: params })
      .pipe(
        tap((response) => {
          console.log('API Response:', response);
        }),
        catchError((error) => {
          this.handleError(error);
          return throwError(error);
        }),
        tap(() => this.spinner.hide()) // Hide spinner after API call
      );
  }

  // PUT API
  putApi(params: any, api: string): Observable<any> {
    this.spinner.show(); // Show spinner before API call
    return this.http.put(environment.baseUrl + api, params).pipe(
      catchError((error) => {
        this.handleError(error);
        return throwError(error);
      }),
      tap(() => this.spinner.hide()) // Hide spinner after API call
    );
  }

  // PUT API with body and params
  putApiCustom(params: any, bodyObj: any, api: string): Observable<any> {
    this.spinner.show(); // Show spinner before API call
    return this.http.put(environment.baseUrl + api, bodyObj, { params: params }).pipe(
      catchError((error) => {
        this.handleError(error);
        return throwError(error);
      }),
      tap(() => this.spinner.hide()) // Hide spinner after API call
    );
  }

  // DELETE API
  deleteApi(params: any, api: string): Observable<any> {
    this.spinner.show(); // Show spinner before API call
    return this.http.delete(environment.baseUrl + api, { params: params }).pipe(
      catchError((error) => {
        this.handleError(error);
        return throwError(error);
      }),
      tap(() => this.spinner.hide()) // Hide spinner after API call
    );
  }

  // Error handling function (you can customize this based on your app)
  private handleError(error: any) {
    // You can show a toast or handle errors accordingly
    console.error('API Error:', error);

    // Example for redirecting user to login on 401 (Unauthorized)
    if (error.status === 401) {
      this.router.navigate(['/login']);
    }

    // You can handle different error codes like 400, 404, 500, etc.
    // Customize this section as per your app requirements
  }

  // Inside ApiService
postApiDelete(api: string): Observable<any> {
  this.spinner.show(); // Show spinner before API call
  return this.http.post(environment.baseUrl + api, {}).pipe(
    tap((response) => {
      console.log('API Response:', response);
    }),
    catchError((error) => {
      this.handleError(error);
      return throwError(() => error);
    }),
    tap(() => this.spinner.hide()) // Hide spinner after API call
  );
}

}
