import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { environment } from '../environment/environment';
import { catchError, Observable, tap, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MirService {

  constructor(private http: HttpClient) { }

  // getAllMir(api: string) {
  //   return this.http.get(environment.baseUrl + api).pipe(
  //     catchError((error) => {
  //       return throwError(error);
  //     })
  //   )
  // }
  // getAllMir(params: any, api: string):Observable<any> {
  //   return this.http.post<any>(environment.baseUrl + api, { params }).pipe(
  //     catchError((error) => throwError(error))
  //   );
  // }
  getAllMir(params: any, api: string):Observable<any> {
    const url = `${environment.baseUrl}${api}?status=${params.status}`
    return this.http.post<any>(url, params)
    // return this.http.post<any>(environment.baseUrl + api, { params }).pipe(
    //   catchError((error) => throwError(error))
    // );
  }
  getViewActivity(assignId: number, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?MIRID=${assignId}`;
    return this.http.post(url,'');
  }

}
