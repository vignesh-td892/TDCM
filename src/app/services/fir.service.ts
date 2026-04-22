import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../environment/environment';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class FirService {

  constructor(private http: HttpClient) { }
  // getAllFir(params: any, api: string):Observable<any> {
  //   return this.http.post<any>(environment.baseUrl + api, { params }).pipe(
  //     catchError((error) => throwError(error))
  //   );
  // }
  getAllFir(params: any, api: string):Observable<any> {
    //console.log('param',params);
    let httpParams = new HttpParams();
  Object.keys(params).forEach(key => {
    if (params[key] !== null && params[key] !== undefined) {
      httpParams = httpParams.append(key, params[key]);
    }
  });
    // const httpParams = new HttpParams({ fromObject: params });
    return this.http.post<any>(`${environment.baseUrl}${api}`,{}, { params:httpParams }).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllFirStatusforcm(params: any, api: string):Observable<any> {
    //console.log('enfkenfce',params)
    const url =`${environment.baseUrl}${api}?status=${params.Status}&projectNumber=${params.projectNo}&constructionManagerId=${params.cmId}&statusCode=${params.statuscode}`
    return this.http.get<any>(url,{}).pipe(
      catchError((error) => throwError(error))
    );
  }
  updateFIR(params: any, api: string): Observable<any> {
    return this.http.post(environment.baseUrl + api, params);
  }
  getAllFirStatus(params: any, api: string):Observable<any> {
    //console.log('param',params);
    let httpParams = new HttpParams();
  Object.keys(params).forEach(key => {
    if (params[key] !== null && params[key] !== undefined) {
      httpParams = httpParams.append(key, params[key]);
    }
  });
    // const httpParams = new HttpParams({ fromObject: params });
    return this.http.post<any>(`${environment.baseUrl}${api}`,{}, { params:httpParams }).pipe(
      catchError((error) => throwError(error))
    );
  }
  getDashboard(user: number, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?userId=${user}`;
    return this.http.get(url);
  }
  getMIRDashboard(user: number,cm:any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?EmpId=${user}&cmId=${cm}`;
    return this.http.get(url);
  }
  getViewActivity(assignId: number, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?FIRId=${assignId}`;
    return this.http.post(url,'');
  }
}
