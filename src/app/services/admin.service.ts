import { HttpClient} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, switchMap, tap, throwError } from 'rxjs';
import { UserService } from './user.service';
import { environment } from '../environment/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
userRole:any;
  constructor(private http:HttpClient,
    private userService:UserService
  ) { }

//   getEmployeesByRole(empTyp:string,projectId:string): Observable<any> {
//     this.userService.user$.subscribe(user => {
      
//       this.userRole = user.userRole
//     //console.log(user)

//     });
//     let apiEndpoint = '';

//     // Define different API endpoints based on the role
//     switch (this.userRole) {
//       case 'project-admin':
//         apiEndpoint = 'project-admin/employees'; // Example API for Project Admin
//         break;
//       case 'construction-admin':
//         apiEndpoint = 'construction-admin/employees'; // API for Construction Admin
//         break;
//       case 'construction-manager':
//         apiEndpoint = 'construction-manager/employees'; // API for Construction Manager
//         break;
//       default:
//         apiEndpoint = 'default/employees'; // Default case
//     }

//     // Return the API call
//     return this.http.get<any[]>(`${environment.baseUrl}${apiEndpoint}`);
  
// }
getEmployeesByRole(empTyp: string, projectId: string): Observable<any> {
  // Subscribe to user role
  return this.userService.user$.pipe(
    switchMap((user: { userRole: any; }) => {
      this.userRole = user.userRole;
      let apiEndpoint = '';

      // Check if the user is a project-admin
      if (this.userRole === 'project-admin') {
        // If employee type is selected, use that to determine the API endpoint
        if (empTyp) {
          // If employee type is 'qaqc' or 'cm', form the corresponding endpoint
          apiEndpoint = `project-admin/${projectId}/${empTyp}-employees`;
        } else {
          // If no employee type is selected, return an error or show a message (based on your design)
          throw new Error('Please select an employee type.');
        }
      } else {
        // For other roles (construction-admin, construction-manager), call the default API
        switch (this.userRole) {
          case 'construction-admin':
            apiEndpoint = `construction-admin/${projectId}/employees`;
            break;
          case 'construction-manager':
            apiEndpoint = `construction-manager/${projectId}/employees`;
            break;
          default:
            apiEndpoint = `default/${projectId}/employees`; // Default case
        }
      }

      // Perform the HTTP request
      return this.http.get<any[]>(`${environment.baseUrl}${apiEndpoint}`);
    })
  );
}
UpdateRole(params: any, api: any) {
  
  return this.http.post(environment.baseUrl + api, params).pipe(
    tap((response: any) => console.log('API Response:', response)),
    catchError((error: any) => {
      return throwError(() => error);
    })
  );
}
getAll(params: any, api: string):Observable<any> {
  return this.http.post<any>(environment.baseUrl + api, params ).pipe(
    catchError((error) => throwError(error))
  );
}

}
