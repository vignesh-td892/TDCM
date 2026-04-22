import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../environment/environment';
import { catchError, tap, throwError } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams, HttpResponse } from '@angular/common/http';
import { error } from 'three';




@Injectable({
  providedIn: 'root'
})
export class CommonService {

  private allProjectSubject = new BehaviorSubject<any[]>([]);
  allProject$ = this.allProjectSubject.asObservable();

  constructor(private http: HttpClient) { }

  getAll(params: any, api: string): Observable<any> {
    return this.http.post<any>(environment.baseUrl + api, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  Allrecords(api:string){
    return this.http.get(environment.baseUrl+api,{
      // responseType: 'blob'   // 👈 VERY IMPORTANT
    }).pipe(
      catchError((error)=>{
        return throwError(error)
      })
    )
  }

 getDprDepApi(api: string) {
    return this.http.get(environment.baseUrl + api).pipe(
      catchError((error) => {
        return throwError(error);
      })
    )
  }





  getAllDetail(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url, { params }).pipe(
      catchError((error) => throwError(() => error))
    );
  }


  createIssue(params: any, api: string): Observable<any> {
    return this.http.post<any>(`${environment.baseUrl}${api}`, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  getAllVendorsDetails(params: any, api: string): Observable<any> {
    //console.log('Request parameters:', params);

    // Construct the URL dynamically based on StatusCode and other parameters
    const url = `${environment.baseUrl}${api}?vendorId=${params.vendorId}`;

    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllEmp(params: any, api: string): Observable<any> {
    //console.log('Request parameters:', params);

    // Construct the URL dynamically based on StatusCode and other parameters
    const url = `${environment.baseUrl}${api}?StatusCode=${params.StatusCode}`;

    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllcalender(params: any, api: string): Observable<any> {

    // Construct the URL dynamically based on StatusCode and other parameters
    const url = `${environment.baseUrl}${api}?constructionManagerId=${params.cmId}`;

    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getcalender(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?constructionManagerId=${params.constructionManagerId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getcm(params: any, api: string) {
    return this.http.get<any>(environment.baseUrl + api, { params }).pipe(
      catchError((error) => throwError(error))
    );
  }

  getAllmaterial(params: any, api: string): Observable<any> {
    return this.http.get<any>(environment.baseUrl + api, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  fetchAllProjects(params: any, api: string): Observable<any> {
    return this.http.get<any>(environment.baseUrl + api, params).pipe(
      catchError((error) => throwError(error))
    );
  }
 
  getAllmaterial2(api: string): Observable<any> {
    return this.http.get<any>(environment.baseUrl + api).pipe(
      catchError((error) => throwError(error))
    );
  }

  getSpeedoMeterChart(api: string, params: any): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}`
    //console.log(';odddd',params,{params})
    return this.http.get<any>(url, { params }).pipe(
      catchError((error) => throwError(error))
    );
  }

   singlePageReport(api: string, params: any): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}`
    //console.log(';odddd',params,{params})
    return this.http.get<any>(url,  params ).pipe(
      catchError((error) => throwError(error))
    );
  }

buildPaymentOutstandings(api:string,params:any):Observable<any>{
  const ulr=`${environment.baseUrl}${api}?projectNo=${params.projectNo}`
  return this.http.get<any>(ulr,params).pipe(
    catchError((error)=>throwError(error))
  );

}
 GetBoqForecastTillDates(api: string, params: any,currentdata:any): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&targetDate=${currentdata}`
    //console.log(';odddd',params,{params})
    return this.http.get<any>(url,  params ).pipe(
      catchError((error) => throwError(error))
    );
  }


  getboqschedulechart(api: string, params: any,currentdata:any): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&targetDate=${currentdata}`
    //console.log(';odddd',params,{params})
    return this.http.get<any>(url,  params ).pipe(
      catchError((error) => throwError(error))
    );
  }




 varientcounts(api: string, params: any): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}`
    //console.log(';odddd',params,{params})
    return this.http.get<any>(url,  params ).pipe(
      catchError((error) => throwError(error))
    );
  }
  getQSDashboardCount(api: string, projectNo: any): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}&targetDate=${projectNo}`
    //console.log(';odddd',params,{params})
    return this.http.get<any>(url).pipe(
      catchError((error) => throwError(error))
    );
  }

  // Get issues
  getAllIssues(params: any, api: string): Observable<any> {
    return this.http.get<any>(environment.baseUrl + api, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  deleteIssueType(id: number, params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?id=${params.id}`;
    return this.http.delete<any>(url).pipe(
      catchError((error) => {
        //console.error('Error occurred:', error);
        return throwError(error);
      })
    );
  }

  // editIssueType(id: number, params: any, api: string): Observable<any> {
  //   //console.log('Request parameters:', params);
  //   const url = `${environment.baseUrl}${api}?id=${params.id}`;
  //   return this.http.delete<any>(url).pipe(
  //     catchError((error) => {
  //       //console.error('Error occurred:', error);
  //       return throwError(error);
  //     })
  //   );
  // }
  editIssueType(id: number, params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?id=${id}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error) => throwError(error))
    );
  }



  getAllProjects(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getDrawingonStatus(params: any, api: string): Observable<any> {
    let queryParams = new URLSearchParams();

    // Add status only if it exists and is not empty
    if (params.status) {
      queryParams.set('status', params.status);
    }

    queryParams.set('projectNo', params.projectNo);

    const url = `${environment.baseUrl}${api}?${queryParams.toString()}`;

    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(() => error))
    );
  }

  getFirStatus(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&status=${params.status}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  gettenderDocuments(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&Statuscode=${params.status}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getmirstatus(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?statuscode=${params.status}&projectNo=${params.projectNo}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }

  getAllSiteEngineers(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}`
    console.log(url, 'dashboard url')
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllSiteEngineerswithDate(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&fromDate=${params.fromDate}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllSiteEngineerswithVendor(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&vendorId=${params.vendor}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }

  getOverallNcrStatus(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&month=${params.monthCode}&year=${params.year}`;
    return this.http.get(url);
  }

  getOverallMrStatus(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?userId=${params.usedId}`;
    return this.http.get(url);
  }

  getAllIssuesbycm(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?ConstructionManagerId=${params.cmId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllSiteEngineersforcm(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&ConstructionManagerId=${params.cmId}`
    console.log(url, "target url")

    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllSiteEngineersforcmwithSE(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&ConstructionManagerId=${params.cmId}&siteEnggId=${params.siteEnggId}`
    console.log(url, "target url")

    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllSiteEngineersdrilldown(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?boqNo=${params.boqNo}&ActivityId=${params.activityId}&projectNo=${params.projectId}&ConstructionManagerId=${params.cmId}&siteEnggId=${params.siteEnggId}`
    console.log(url, "target url")

    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllSiteEngineersdpr(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&ConstructionManagerId=${params.cmId}&StatusCode=${params.statuscode}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getDateInfo(params: any, api: string) {
    const url = `${environment.baseUrl}${api}?date=${params.date}&constructionManagerId=${params.constructionManagerId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllSiteEngineersNcr(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?ProjectNo=${params.projectId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllSiteEngineersworkforce(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?ProjectNo=${params.projectId}&siteEngineer=${params.seId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }

  getDprPosted(params: any, api: string): Observable<any> {
    // const url =`${environment.baseUrl}${api}?empNo=${params.empNo}`
    const url = `${environment.baseUrl}${api}?empNo=${params}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  updatePostNcr(params: any, api: any, payload: any): Observable<any> {
    // const url =`${environment.baseUrl}${api}?empNo=${params.empNo}`
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}`
    return this.http.post<any>(url, payload).pipe(
      catchError((error) => throwError(error))
    );
  }

  updateIssueType(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?IssueID=${params.issueId}`
    return this.http.post<any>(url, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  activityBreakdown(user: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${user.projectNo}&empId=${user.empId}&reporterId=${user.reporterId}&statuscode=${user.statuscode}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }

  getmanhourssiteengineerwise(user: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?empId=${user.emp}&reporterId=${user.reporter}&projectNo=${user.projectNo}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }

  materialDrill(user: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${user.projectNo}&empId=${user.empId}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }

  getAllSiteEngineers2(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }

  getAllSiteEngineers2SIteEng(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&ConstructionManagerId=${params.ConstructionManagerId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getBOQbreakdown(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?BOQNO=${params.boq}&projectNo=${params.projectNo}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }

  getAllFirStatus(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?status=${params.Status}&projectNumber=${params.projectNo}&constructionManagerId=${params.cmId}&statusCode=${params.statuscode}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllFirStatuswithtype(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?status=${params.Status}&projectNumber=${params.projectNo}&constructionManagerId=${params.cmId}&statusCode=${params.statuscode}&type=${params.type}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getAllmirrecipetStatus(params: any, api: string): Observable<any> {
    let httpParams = new HttpParams();

    if (params.status) {
      httpParams = httpParams.set('status', params.status);
    }
    if (params.projectNo) {
      httpParams = httpParams.set('projectNo', params.projectNo);
    }
    if (params.cmId) {
      httpParams = httpParams.set('constructionManagerId', params.cmId);
    }
    if (params.statuscode) {
      httpParams = httpParams.set('statuscode', params.statuscode);
    }

    const url = `${environment.baseUrl}${api}`;

    return this.http.get<any>(url, { params: httpParams }).pipe(
      catchError((error) => throwError(error))
    );
  }


  // getAllFir(params: any, api: string):Observable<any> {
  //   const url =`${environment.baseUrl}${api}`
  //   return this.http.get<any>(url,{}).pipe(
  //     catchError((error) => throwError(error))
  //   );
  // }

  getequipment(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&type=${params.type}`
    return this.http.post<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }

  GetMaterialDrillDown(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?DprId=${params.DprId}&projectNo=${params.projectId}&ConstructionManagerId=${params.cmId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }

  getEquipmentDrill(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectId}&assetNo=${params.assetNo}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  getNCR(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const url = `${environment.baseUrl}${api}?statuscode=${params.statuscode}&NCRId=${params.NCRId}&Projectno=${params.projectNo}`;
    console.log(url)
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }


  getAllGRN(params: any, api: string) {
    return this.http.get(environment.baseUrl + api, { params }).pipe(
      catchError((error) => throwError(error))
    );
  }
  getNotificationCount(user: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?UserId=${user}`;
    return this.http.post(url, {});  // The body can remain empty or send an empty object
  }
  getAllEmployees(params: any, api: string): Observable<any> {
    return this.http.post<any>(environment.baseUrl + api, { params }).pipe(
      catchError((error) => throwError(error))
    );
  }
  getEmpCount(user: any, api: string): Observable<any> {
    //console.log('userccscs', user);

    let url = `${environment.baseUrl}${api}?ProjectId=${user.ProjectId}`;

    if (user.category) {
      url += `&category=${user.category}`;
    }

    return this.http.get(url);
  }

  getEmpCountonStatus(user: any, api: string): Observable<any> {
    //console.log('userccscs',user)
    const url = `${environment.baseUrl}${api}?ProjectId=${user.ProjectId}&StatusCode=${user.statusCode}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }

  getQaqcDprReview(user: any, api: string): Observable<any> {
    //console.log('userccscs',user)
    const url = `${environment.baseUrl}${api}?statuscode=${user.statuscode}&projectNo=${user.projectNo}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }
  getQaqcMir(user: any, api: string): Observable<any> {
    //console.log('userccscs',user)
    const url = `${environment.baseUrl}${api}?status=${user.status}&projectNo=${user.projectNo}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }
  getQsMir(user: any, api: string): Observable<any> {
    //console.log('userccscs 123444',user)
    const url = `${environment.baseUrl}${api}?status=${user.status}&projectNo=${user.proNo}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }
  getQsMirFir(user: any, api: string): Observable<any> {
    //console.log('userccscs 123444',user)
    const url = `${environment.baseUrl}${api}?status=${user.Status}&projectNumber=${user.proNo}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }
  getMirCalc(user: any, api: string): Observable<any> {
    //console.log('userccscs',user)
    const url = `${environment.baseUrl}${api}?projectNo=${user.proNo}&MIRNO=${user.mir}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }
  getFirCalc(user: any, api: string): Observable<any> {
    //console.log('userccscs',user)
    const url = `${environment.baseUrl}${api}?projectNo=${user.proNo}&FIRNO=${user.fir}`;
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }
  // common.service.ts
  getFirCalcEligibility(user: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}`;

    const params = new HttpParams()
      .set('projectNo', user.proNo)
      .set('FIRNO', user.fir);

    return this.http.get<any>(url, { params });
  }

  getmaterial(user: any, api: string): Observable<any> {
    //console.log('userccscs',user)
    // const url = `${environment.baseUrl}${api}?itemcode=${user.itemCode}&itemdescription=${user.itemDes}&activityid=${user.act}&boqno=${user.boqNo}`;

    const url = `${environment.baseUrl}${api}?itemcode=${user.itemCode}&itemdescription=${user.itemDes}&activityid=${user.act}&boqno=${user.boqNo}&firId=${user.firId}&firLineNumber=${user.firLineNumber}`
    return this.http.get(url, {});  // The body can remain empty or send an empty object
  }

  getEmpCountworkforce(user: any, api: string): Observable<any> {
    //console.log('userccscs',user)
    const url = `${environment.baseUrl}${api}?userId=${user.PersonNumberTdc} &projectNo=${user.projectId}`;
    return this.http.post(url, {});  // The body can remain empty or send an empty object
  }
  getbasedonact(params: any, api: string): Observable<any> {
    //console.log('enfkenfce',params)
    const roleName = localStorage.getItem('roleName');
    const cmId = roleName === 'Construction Manager' ? params.cm : ''
    const url = `${environment.baseUrl}${api}?ActId=${params.selectedActId}&projectNo=${params.projectNo}&ConstructionManagerId=${cmId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }
  postMultipleDevice(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?EmployeeId=${params.selectedActId}&projectNo=${params.projectNo}&Allow=${params.allow}`;

    return this.http.post<any>(url, {}).pipe(
      catchError((error) => throwError(() => error))
    );
  }


  getAllqaqc(api: string): Observable<any> {
    return this.http.get<any>(environment.baseUrl + api).pipe(
      catchError((error) => throwError(error))
    );
  }


  getQaqc(params: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}`
    //console.log(';odddd',params,{params})
    return this.http.get<any>(url, { params }).pipe(
      catchError((error) => throwError(error))
    );
  }



  getAllManCountDatas(user: any, api: string): Observable<any> {
    const url = `${environment.baseUrl}${api}?ConstructionManagerId=${user.PersonNumberTdc}&projectNo=${user.projectId}`
    return this.http.get<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }

  postApinotificationmarkasRead(params: any, api: string): Observable<any> {

    // Correct the order of parameters in the post method
    return this.http.post(environment.baseUrl + api, params).pipe(
      tap((response: any) => console.log('API Response:', response)),
      catchError((error) => {

        return throwError(() => error);
      })
    );
  }
  postApinotificationmarkasReadclearall(api: string, obj: any): Observable<any> {
    const url = `${environment.baseUrl}${api}?IsClear=true`;

    return this.http.post(url, obj).pipe( // Empty body passed as second argument
      tap((response: any) => console.log('API Response:', response)),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  getFilter(params: any, api: string): Observable<any> {
    const queryParams = new URLSearchParams({
      PlanStartOriginal: params.PlanStartOriginal,
      PlanFinishOriginal: params.PlanFinishOriginal,
      fromDate: params.fromDate || '',
      toDate: params.toDate || '',
      discipline: params.discipline || '',
      wbsSystem: params.wbsSystem || '',
      constructionManager: params.constructionManager || '',
      siteEngineer: params.siteEngineer || '',
      workStatus: params.workStatus || '',
      boqNo: params.boqNo || '',
      activityId: params.activityId || '',
      includeMaterial: String(params.includeMaterial || false),
      includeManforce: String(params.includeManforce || false),
      includeEquipment: String(params.includeEquipment || false),
      includeBOQDescription: String(params.includeBOQDescription || false)
    });

    const url = `${environment.baseUrl}${api}?${queryParams.toString()}`;
    //console.log('Calling API:', url);

    return this.http.get<any>(url).pipe(
      catchError((error) => throwError(() => error))
    );
  }

  //get all project
  getAllProject(params: any, api: string) {
    if (this.allProjectSubject.value.length > 0) {
      this.refreshProject(params, api);
      return;
    }
    this.refreshProject(params, api);
  }

  refreshProject(params: any, api: string) {

    let url = `${environment.baseUrl + api}`
    if (params.viewScreen) {
      url += `?viewScreen=${params.viewScreen}`
    }
    return this.http.get<any>(url).subscribe({
      next: (projects: any) => {
        this.allProjectSubject.next(projects?.body?.details);
      },
      error: (err) => catchError((error) => throwError(() => error)),
    })
  }

  //get all employees time sheet by project id , month and year wise
  getAllEmpTimeSheet(params: any, api: string) {
    const url = `${environment.baseUrl}${api}?ProjectID=${params.projectId}&Month=${params.month}&Year=${params.year}`
    // const url = `http://10.0.2.55:89/api/Timesheet/GetOTApprovalDetails?ProjectID=5718&Month=6&Year=2025`
    return this.http.get<any>(url, params).pipe(
      catchError((error) => throwError(() => error))
    );
  }

  //get all employees time sheet by project id, month, year and type
  getAllEmpTimeSheetByType(params: any, api: string) {
    let httpParams = new HttpParams()
      .set('ProjectID', params.projectId)
      .set('Month', params.month)
      .set('Year', params.year)
      .set('Type', params.type ?? '');

    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url, { params: httpParams }).pipe(
      catchError((error) => throwError(() => error))
    );
  }


  //update the ot approval details to tdcm database
  updateOtDetails(api: string, params: any, projectNo: any) {
    const url = `${environment.baseUrl}${api}?ProjectId=${projectNo}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  //update quick pay details to HRMS (no projectId)
  updateEmployeeQuickPayDetails(api: string, params: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  //update the ot approval details for hrms database
  finalizeOtDetails(api: string, params: any, projectNo: any) {
    const url = `${environment.baseUrl}${api}?ProjectId=${projectNo}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  //post quick pay details to HRMS
  postEmployeeQuickPayDetailsToHRMS(api: string, params: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  //get quick pay details
  getQuickPayDetails(api: string) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error) => throwError(() => error))
    );
  }

  //get quick pay project count
  getQuickPayProjectCount(api: string) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error) => throwError(() => error))
    );
  }

  //reset the employee ot changes
  resetOtChanges(api: string, params: any) {
    const url = `${environment.baseUrl}${api}?ProjectId=${params.projectId}&month=${params.month}&year=${params.year}`;
    return this.http.post<any>(url, {}).pipe(
      catchError((error) => throwError(error))
    );
  }


  getUpdatedDisciplineEmp(api: string, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params?.projectNo}`;
    return this.http.get<any>(url, {}).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all mir drill bill details
  getMirBillDetails(api: string, params: any) {
    const url = `${environment.baseUrl}${api}?boqNo=${params.boqNo}&projectNo=${params.projectNumber}`;
    return this.http.get<any>(url, {}).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all fir drill bill details
  getFirBillDetails(api: string, params: any) {
    // Replace spaces with + (many servers interpret + as space)
    const typeParam = (params.type || '').replace(/ /g, '+');
    const url = `${environment.baseUrl}${api}?boqNo=${params.boqNo}&projectNo=${params.projectNumber}&type=${typeParam}`;
    console.log('Final URL:', url);

    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    );
  }



  //reset the material link
  resetLinkedMaterials(api: string, params: any) {
    const url = `${environment.baseUrl}${api}?firLineNumber=${params.firLineNumber}`;
    return this.http.post<any>(url, {}).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all material for fir
  getAllMaterial(api: string, params: any) {
    const url = `${environment.baseUrl}${api}?itemCode=${params.itemCode}&activityId=${params.activityId}`;
    return this.http.get<any>(url, {}).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //add update material for fir
  addUpdateFirMaterial(api: string, params: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //updated non boq materials
  updateNonBoqMatItems(api: string, params: any) {
    const url = `${environment.baseUrl}${api}`
    return this.http.post<any>(url, params).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all activity details by boq no
  getAllActByBoqNo(api: string, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&boqNo=${params.boqNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    );
  }


  //get all activity submission by activity id
  getAllActSubmission(api: string, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&activityId=${params.activityId}`
    return this.http.get<any>(url, params).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all project summary overview
  getAllProjectOverview(api: string) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all dashboard count for pd dashboard
  getAllPDCount(api: string, projectNo: string | number) {
    const url = `${environment.baseUrl}${api}?ProjectNo=${projectNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //Finalize regular hours attendance
  finalizeRegularHrs(api: string, payload: any) {
    const url = `${environment.baseUrl}${api}?ProjectId=${payload.projectId}&Month=${payload.month}&Year=${payload.year}&IsRegularFinalize=${payload.isRegularFinalize}`;
    return this.http.post<any>(url, {}).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all boq list for ipa generation
  getAllIpaGeneration(api: string, projectId: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectId}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  getAllIpaGenerationwithvendor(api: string, projectId: any, vendor: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectId}&vendorId=${vendor}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }



  //get all boq list for ipc generation
  getAllIpcGeneration(api: string, projectId: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectId}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  // generate ipc
  generateIPC(api: any, params: any) {
    const url = `${environment.baseUrl}${api}`
    return this.http.post<any>(url, params).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //Get All

  getAllData(params: any, api: string): Observable<any> {
    return this.http.get<any>(environment.baseUrl + api, params).pipe(
      catchError((error) => throwError(error))
    );
  }

  //post ipa invoice generation
  postInvoiceForIPA(api: any, params: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  // IPA / IPC Invoice Fir invoice generation
  getFirInvoiceGeneration(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?invoiceType=${params.invoiceType}&projectNo=${params.projectNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }
  getFirInvoiceGenerationwithwcc(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?invoiceType=${params.invoiceType}&projectNo=${params.projectNo}&vendorId=${params.vendorId}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  getConsolidatedReport(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?Month=${params.month}&Year=${params.year}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }
  getConsolidatedReportProjectWise(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?ProjectID=${params.projectNo}&Month=${params.month}&Year=${params.year}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  getTimeSheetHistory(api: string, params: { month: number | string; year: number | string; typeno: number | string }) {
    const url = `${environment.baseUrl}${api}?Month=${params.month}&Year=${params.year}&TypeNo=${params.typeno}`;
    return this.http.post<any>(url, {}).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get individual IPA / IPC generation
  getIPAandIPCInfo(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&invoiceType=${params.invoiceType}&invoiceNumber=${params.invoiceNumber}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }
  getIPAandIPCInfo2(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&invoiceType=${params.invoiceType}&invoiceNumber=${params.invoiceNumber}&vendorId=${params.vendorId}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //update invoice generation details
  updateInvoice(api: any, params: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all fir quantification list by boq no
  getAllFirQuantification(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&boqNo=${params.boqNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }


  //update fir qty for boq ipa current qty
  updateBoqCurrentQty(api: any, params: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //reset current qty for boq ipa
  resetCurrentQty(api: any, params: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, params).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all utilized fir quantity for invoice generation
  getFirLogForInvoice(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&boqNo=${params.boqNo}&invoiceNumber=${params.invoiceNumber}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }


  //get all utilized mir quantity for invoice generation
  getMirLogForInvoice(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&boqNo=${params.boqNo}&invoiceNumber=${params.invoiceNumber}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //upload qs document master file
  uploadFileForQs(api: any, projectNo: any, fileCollection: any) {
    console.log('ddd',fileCollection)
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.post<any>(url, fileCollection).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }
  uploadFileForQswithType(api: any, projectNo: any, type: any, fileCollection: any) {
    console.log('file', fileCollection)
  const url = `${environment.baseUrl}${api}?projectNo=${projectNo}&Type=${type}`;

  return this.http.post<any>(url, fileCollection).pipe(
    catchError((error: any) => throwError(() => error))
  );
}

uploadFile(api: any, formData: FormData) {
  const url = `${environment.baseUrl}${api}`;
  return this.http.post<any>(url, formData).pipe(
    catchError((error: any) => throwError(() => error))
  );
}

uploadFileWithProjectNo(api: any, projectNo: any, formData: FormData) {
  const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
  return this.http.post<any>(url, formData).pipe(
    catchError((error: any) => throwError(() => error))
  );
}

 getAllDocumentMasterFile(api: any, projectNo: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all uploaded file for document master
  getAllDocumentMasterFileforPD(api: any, projectNo: any, type: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}&Type=${type}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all task management data for ipc
  getIpcForTask(api: any, projectNo: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get over all project information
  getOverallProjectInfo(api: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }


  //update project information in QS Module
  updateProjectInfo(api: any, projectNo: any, payload: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.post<any>(url, payload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all dropdown for boq variation
  getAllDropdown(api: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //update boq variation order for unifier
  updateBoqVariation(api: any, payload: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, payload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get overall ot/ regular hours amount
  // getOverallAmount(api: any, params: any) {
  //   const url = `${environment.baseUrl}${api}?ProjectNo=${params.projectId}&month=${params.month}&year=${params.year}`;
  //   return this.http.get<any>(url).pipe(
  //     catchError((error: any) => throwError(() => error))
  //   )
  // }
  getOverallAmount(api: any, params: any) {
  const url = `${environment.baseUrl}${api}?ProjectNo=${params.ProjectNo}&month=${params.month}&year=${params.year}`;
  
  return this.http.get<any>(url).pipe(
    catchError((error: any) => throwError(() => error))
  );
}

  //update overall project for ot approval
  updateOverallOtApproval(api: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, '').pipe(
      catchError((error: any) => throwError(() => error))
    )
  }


  //get mir fields by project Id
  getMirFieldsByPjtId(api: any, projectno: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectno}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //updated mir fields by project id
  postMirFields(api: any, mirPayload: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, mirPayload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }


  //update mir fields format
  postMirFieldFormat(api: any, mirPayload: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, mirPayload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }


  //update mir format value by project id
  updateMirNoFormat(api: any, mirNoFormat: any, type: string, projectNo: any) {
    const url = `${environment.baseUrl}${api}?mIRNumberFormat=${mirNoFormat}&type=${type}&projectNo=${projectNo}`;
    return this.http.post<any>(url, '').pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get mir no format by project id
  getMirNoFormat(api: any, projectno: any, type: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectno}&type=${type}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all multilingual words
  getAllMultilingual(api: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //post new multilingual word
  addNewMultilingualWord(api: any, wordPayload: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, wordPayload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //update individual multilingual word
  updateMultilingual(api: any, id: number, wordPayload: any) {
    const url = `${environment.baseUrl}${api}?id=${id}`;
    return this.http.post<any>(url, wordPayload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all boq and it's activity list by project id
  getAllBoqActivity(api: any, projectno: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectno}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get value for ipc and fir value
  getIpcFirValue(api: any, projectno: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectno}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all data for s graph
  // getSGraphData(api: any, viewMode: string, projectno: any) {
  //   const url = `${environment.baseUrl}${api}?viewMode=${viewMode}&projectNo=${projectno}`;
  //   return this.http.get<any>(url).pipe(
  //     catchError((error: any) => throwError(() => error))
  //   )
  // }
   getSGraphData(api: any, viewMode: string, projectno: any) {
    const url = `${environment.baseUrl}${api}?viewMode=${viewMode}&projectNo=${projectno}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //master data excel uploads
  uploadMasterData(api: any, projectNo: any, formData: FormData) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.post<any>(url, formData).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all master upload logs
  getAllMasterLog(api: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all ipc from the server
  getAllIpcFiles(api: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get all ipc from the server
  getIpcFileById(api: any, ipcFileId: any) {
    const url = `${environment.baseUrl}${api}/${ipcFileId}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  //get ipa/ ipc previous values
  getInvoicePreviousValues(api: any, params: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${params.projectNo}&type=${params.invoiceType}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  // getAllTaskTransferEmployee(api: string, projectNo: number | string,cmId?: number | string) {
  //   const url = `${environment.baseUrl}${api}?projectNo=${projectNo}&cmId=${cmId}`;
  //   return this.http.get<any>(url).pipe(
  //     catchError((error: any) => throwError(() => error))
  //   )
  // }
  getAllTaskTransferEmployee(api: string, projectNo: number | string, cmId?: number | string) {

  let params = new HttpParams().set('projectNo', projectNo.toString());

  if (cmId) {
    params = params.set('cmId', cmId.toString());
  }

  const url = `${environment.baseUrl}${api}`;

  return this.http.get<any>(url, { params }).pipe(
    catchError((error: any) => throwError(() => error))
  );
}

  transferQaQcEngg(api: string, payload: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, payload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  transferHistory(api: string, params?: Record<string, any>) {
    const queryParams = params
      ? Object.entries(params)
          .filter(([_, value]) => value !== null && value !== undefined && value !== '')
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
          .join('&')
      : '';

    const url = `${environment.baseUrl}${api}${queryParams ? `?${queryParams}` : ''}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  getQsIpcValue(api: string, projectNo: number | string) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  getVariationOrderSummary(api: string, projectNo: number | string) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  getAllDataByProjectId(api: string, projectNo: number | string) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  };

  postDataByProjectId(api: string, projectNo: number | string, payload: any) {
    const url = `${environment.baseUrl}${api}?projectNo=${projectNo}`;
    return this.http.post<any>(url, payload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  addUpdateMandatory(api: string, payload: any) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.post<any>(url, payload).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  getAllYears(api: string) {
    const url = `${environment.baseUrl}${api}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }

  getAllMonthByYear(api: string, year: string | number) {
    const url = `${environment.baseUrl}${api}?year=${year}`;
    return this.http.get<any>(url).pipe(
      catchError((error: any) => throwError(() => error))
    )
  }



}
