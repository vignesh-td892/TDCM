import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../environment/environment';
import { catchError, Observable, of, tap, throwError } from 'rxjs';
import { Apiendpoint } from '../api/apiendpoint';

@Injectable({
  providedIn: 'root'
})
export class DprService {

  constructor(private http: HttpClient) { }

  // -------------- Get Department API --------------//

  getDprDepApi(api: string) {
    return this.http.get(environment.baseUrl + api).pipe(
      catchError((error) => {
        return throwError(error);
      })
    )
  }

  // -------------- Get Site Engineer API --------------//

  getSiteEngineerApi(params: any, api: string) {
    //console.log('apiii',params,{params})
    return this.http.get(environment.baseUrl + api, { params }).pipe(
      catchError((error) => throwError(error))
    );
  }

     // Method to get the DPR dashboard details for all and specific engineer

  getDPRDashBoardDetails(params: any, api: string): Observable<any> {
    //console.log('params',params)
    const url =`${environment.baseUrl}${api}?EmpId=${params.EmpId}`
    return this.http.get<any>(url,{}).pipe(
      catchError((error) => throwError(error))
    );
  }
getDPRDashBoardDetailsforCm(params: any, api: string): Observable<any> {
    //console.log('params',params)
    const url =`${environment.baseUrl}${api}?EmpId=${params.EmpId}&projectNo=${params.projectNo}&ConstructionManagerId=${params.cmId}`
    return this.http.get<any>(url,{}).pipe(
      catchError((error) => throwError(error))
    );
  }





  // -------------- Get Division Description API --------------//

  getDivisionDeptApi(
    boqNo: string,
    params: any,
    api: string
  ): Observable<any> {
    const url = `${environment.baseUrl}${api}?boqNo=${boqNo}`;
    return this.http.get<any>(url, {
      params,
    }).pipe(
      catchError((error) => {
        //console.error('Error in getDivisionDeptApi:', error);
        return throwError(error);
      })
    );
  }

  // -------------- Post DPR API --------------//

  postAssignBOQActivities(params: any, api: any, observeResponse: boolean = false) {
    const url = environment.baseUrl + api;
    if (observeResponse) {
      return this.http.post(url, params, { observe: 'response' }).pipe(
        catchError((error) => {
          return throwError(() => error);
        })
      );
    }

    return this.http.post(url, params).pipe(
      tap((response: any) => console.log('API Response:', response)),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  //-----------------Assign Employees----------------//

  postAssignEmployess(params: any, api: any, userId: any) {
    const url = `${environment.baseUrl}${api}?userId=${userId}`;
    return this.http.post(url, params).pipe(
      tap((response: any) => console.log('API Response:', response)),
      catchError((error) => throwError(() => error))
    );
  }


  //------------- Upload File --------------------------//

  bulkUpload(formData: FormData, api: string): Observable<any> {
    const apiUrl = `${environment.baseUrl}${api}`;
    return this.http.post(apiUrl, formData).pipe(
      tap((response) => console.log('API Response:', response)),
      catchError((error) => {
        //console.error('Error during upload:', error);
        return throwError(() => new Error(error.message || 'Upload failed'));
      })
    );
  }


  // -------------- Get DPR Activity List --------------//

  getDprActivityList(statusCode: number, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?statusCode=${statusCode}`;
    return this.http.get(url);
  }

  getAllDprActivityList(statusCode: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?statusCode=${statusCode}`;
    return this.http.get(url);
  }
  getAllunassignedEmp(statusCode: any,proNum:any, api: string): Observable<any>{
      const url = `${environment.baseUrl}${api}?statusCode=${statusCode}&ProjectNo=${proNum}`;
      return this.http.get(url);
  }
  getAllunassignedEmpwithcm(cmId:any,statusCode: any,proNum:any, api: string): Observable<any>{
      const url = `${environment.baseUrl}${api}?statusCode=${statusCode}&ProjectNo=${proNum}&ConstructionManagerId=${cmId}`;
      return this.http.get(url);
  }
  getActSA(cmId:any,statusCode: any,proNum:any, api: string): Observable<any>{
      const url = `${environment.baseUrl}${api}?ConstructionManagerId=${cmId}&statusCode=${statusCode}&ProjectNo=${proNum}`;
      //console.log('super admin url',url)
      return this.http.get(url);
  }
  getActSAType(cmId:any,statusCode: any,proNum:any,type:any, api: string): Observable<any>{
      const url = `${environment.baseUrl}${api}?ConstructionManagerId=${cmId}&statusCode=${statusCode}&ProjectNo=${proNum}&type=${type}`;
      //console.log('super admin url',url)
      return this.http.get(url);
  }
  getAllunassignedEmpwithStatus(statusCode: any,proNum:any, status:any,api: string): Observable<any>{
    let url = `${environment.baseUrl}${api}?statusCode=${statusCode}&projectNo=${proNum}`;
  
    if (status) {
      url += `&status=${status}`;
    }
  
    // const url = `${environment.baseUrl}${api}?statusCode=${statusCode}&projectNo=${proNum}&status=${status}`;
    return this.http.get(url);
}
  // getSuperAdminEmp(statusCode: any, api: string,projectNum:any,assignmentType:any): Observable<any> {
  //   const url = `${environment.baseUrl}${api}?statusCode=${statusCode}&ProjectNo=${projectNum}&AssignType=${assignmentType}`;
  //   return this.http.get(url);
  //    // The body can remain empty or send an empty object
  // }
//   getSuperAdminEmp(statusCode: any, api: string, projectNum: any, assignmentType?: any): Observable<any> {
//     let url = `${environment.baseUrl}${api}?statusCode=${statusCode}&ProjectNo=${projectNum}`;

//     if (assignmentType) {
//         url += `&AssignType=${assignmentType}`;
//     }

//     return this.http.get(url);
// }
getSuperAdminEmp( statusCode: any, api: string, projectNum: any, assignmentType?: any,cmId?: any,category?:any): Observable<any> {
  let url = `${environment.baseUrl}${api}?statusCode=${statusCode}`;

  //console.log('Assign',assignmentType)

  if (assignmentType !== 'undefined' ) {
      url += `&AssigneType=${assignmentType}`;
  }
 

  url += `&ProjectNo=${projectNum}`;
  if(cmId && cmId != 'undefined'){
    url+=`&ConstructionManagerId=${cmId}`
   }
   if(category){
    url+=`&category=${category}`
   }

  return this.http.get(url);
}


  getbyRoleID(roleId: any,poNo:any,api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?roleId=${roleId}&projectNo=${poNo}`;
    return this.http.get(url);
  }
  getbyRoleIDbyCm(cmId: any,poNo:any,api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${poNo}&ConstructionManagerId=${cmId}`;
    return this.http.get(url);
  }

  // -------------- Get View All Activity List --------------//

  getViewActivity(assignId: number, api: string): Observable<any> {
    //debugger;
    const trim = api.trim();
    const url = `${environment.baseUrl}${trim}?id=${assignId}`;
    return this.http.get(url);
  }

  // -------------- Update All Activity List --------------//

  updateAssignedActivity(params: any, api: string): Observable<any> {
    return this.http.post(environment.baseUrl + api, params);
  }

  // -------------- Get All Approval & Rejected List --------------//

  getApprovedRejectedList(api: string, statusCode: number): Observable<any> {
    const url = `${environment.baseUrl}${api}?status=${statusCode}`;
    return this.http.get<any>(url); // Specify the expected return type if possible
  }

  // -------------- Post Approved List --------------//

  postApproveList(params: any, api: string) {
    return this.http.post(environment.baseUrl + api, params)
  }
  //-------------------BOQ-----------------------//
  getBOQActivity(assignId: any, api: string): Observable<any> {
    //debugger;
    const trim = assignId.trim();
    const url = `${environment.baseUrl}${api}?BoqNo=${assignId}`;
    return this.http.get(url);
  }

    // // Method to fetch the DPR report data based on FromDate and ToDate
    // getDprReport(fromDate: string, toDate: string): Observable<any[]> {
    //   // Prepare the query parameters
    //   const params = new HttpParams()
    //     .set('FromDate', fromDate)
    //     .set('ToDate', toDate);

    //   // API call using the endpoint from api-endpoints.ts
    //   return this.http.get<any[]>(`${environment.baseUrl}${Apiendpoint.DPR_REPORT}`, { params })
    //     .pipe(
    //       tap(response => //console.log('Fetched DPR Report', response)), // You can remove this log or replace it with a proper logging service
    //       catchError(error => {
    //         //console.error('Error fetching DPR Report', error); // Handle error properly
    //         return throwError(error);
    //       })
    //     );
    // }

     // -------------- Get DPR Report based on FromDate and ToDate --------------//
  getDprReport(fromDate: string, toDate: string): Observable<{ body: { count: number; details: any[] } }> {
    // Prepare the query parameters
    const params = new HttpParams()
      .set('FromDate', fromDate)
      .set('ToDate', toDate);

    // Make the API call using the endpoint from api-endpoints.ts
    return this.http.get<{ body: { count: number; details: any[] } }>(`${environment.baseUrl}${Apiendpoint.DPR_REPORT}`, { params }).pipe(
      tap(response => console.log('Fetched DPR Report', response)), // Optional log
      catchError(error => {
        //console.error('Error fetching DPR Report', error); // Handle error properly
        return throwError(error);
      })
    );
  }


  reportDrillTable(params: any, api: string): Observable<any> {
    //console.log('Request parameters:', params);

    // Construct the URL dynamically based on StatusCode and other parameters
    const url = `${environment.baseUrl}${api}?DPRID=${params.DPRID}`;

    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }


}
