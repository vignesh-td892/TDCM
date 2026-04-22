// import { CommonModule } from '@angular/common';
// import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
// import { DprService } from '../services/dpr.service';
// import { Apiendpoint } from '../api/apiendpoint';
// import { FormsModule } from '@angular/forms';
// import { ApiService } from '../services/api.service';
// import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
// import { CommonService } from '../services/common.service';

// @Component({
//   selector: 'app-siteengineer-assignment',
//   standalone: true,
//   imports: [CommonModule,FormsModule,NgMultiSelectDropDownModule],
//   templateUrl: './siteengineer-assignment.component.html',
//   styleUrl: './siteengineer-assignment.component.scss'
// })
// export class SiteengineerAssignmentComponent {
//   empList:any;
//   filteredEmpList:any;
//   showDropdown:boolean=false;
//   employeeName:any;
//   employeeId:any;
//   boqList:any;
//   selectedBoqIds: number[] = [];
//   employeeList: any[] = []; // Employee list from API
//   selectAll: boolean = false;
//   activities:any[]=[];
//   constructor(private dprService:DprService,
//     private apiService:ApiService,private commonService:CommonService
//   ){

//   }
//   @ViewChild('dropdown') dropdown!: ElementRef; // Reference to the dropdown element

//   @HostListener('window:scroll', [])
//   onScroll() {

//     this.showDropdown = false; // Close the dropdown on scroll
//   }
//   ngOnInit(){
//     this.getEmployeeList();
//     this.getBoqList();
//     this.getAllActivites();
//   }
//   dropdownSettings = {
//     singleSelection: false,
//     idField: 'boqId',
//     textField: 'boqName',
//     selectAllText: 'Select All',
//     unSelectAllText: 'Unselect All',
//     itemsShowLimit: 5,
//     allowSearchFilter: true // Enable search in the dropdown
//   };

//  getEmployeeList(): void {
//     const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
//     const params = { PersonNumberTdc };
//     this.dprService.getSiteEngineerApi(params, Apiendpoint.getEngineerEmpId).subscribe({
//       next: (data: any) => {
//         console.log('deed',data)
//         this.empList = data.body.details;
//       }
//     });
//   }
//   searchEmpDetails(): void {

//       this.getEmployeeList(); // Fetches the list from API

//   }

//   selectEmp(emp: any): void {

//     console.log('emp',emp);
//     this.employeeId = emp.empId
//     this.employeeName = emp.empName;
//     this.showDropdown = false;
//   }
//   checkSelectAll(): void {
//     this.selectAll = this.activities.every(
//       (employee) => employee.selected
//     );
//   }
//   toggleSelectAll(): void {
//     this.activities.forEach((employee) => {
//       employee.selected = this.selectAll;
//     });
//   }
//   // Submit selected data
//   submitSelected(): void {
//     const selectedEmployees = this.activities.filter(
//       (employee) => employee.selected
//     );

//     // Submit selected data via API

//   }
//   getAllActivites(){
//     this.commonService.getAllProjects({},Apiendpoint.GetBOQActivityList).subscribe((res)=>{
// console.log('projects',res.body.details)
//     this.activities = res.body.details;
//     console.log('prrr',this.activities)
//     })
//   }
//   selectEmpForFilter(emp: any) {

//     // this.empDetailsForFilter = emp;
//     // console.log('empdetails',this.empDetailsForFilter)
//     // this.filterForm.get('employeeName')?.setValue(emp.empName);
//     this.showDropdown = false;
//   }
//   filterEmpDetails(event: any): void {

//     const searchTerm = event.target?.value?.toLowerCase();

//     // Ensure empList and siteEngineerName are ready
//     if (!this.empList || this.empList.length === 0) {
//       console.log('empList is not loaded yet');
//       return;
//     }

//     if (searchTerm) {
//       this.filteredEmpList = this.empList.filter((emp: any) =>
//         emp.engFullNameTdc.toLowerCase().includes(searchTerm) // Case-insensitive search
//       );
//     } else {
//       this.filteredEmpList = [...this.empList];
//     }


//     this.showDropdown = this.filteredEmpList.length > 0;
//     console.log('Dropdown visibility:', this.showDropdown);
//   }
//   getBoqList() {
//     this.apiService.getApi({}, Apiendpoint.getallBOQ).subscribe({
//       next: (res) => {
//         this.boqList = res.body[0].details;
//         console.log('boq',this.boqList);
//       },
//       error: (error) => console.error('Error fetching BOQ List:', error)
//     });


//   }

// }


import { CommonModule, DatePipe } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { DprService } from '../services/dpr.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { CommonService } from '../services/common.service';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-siteengineer-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule, NgMultiSelectDropDownModule],
  providers: [DatePipe],
  templateUrl: './siteengineer-assignment.component.html',
  styleUrls: ['./siteengineer-assignment.component.scss']
})
export class SiteengineerAssignmentComponent {
  isAssignTabActive: boolean = true;
  empList: any;
  filteredEmpList: any;
  showDropdown: boolean = false;
  employeeName: any;
  employeeId: any;
  boqList: any;
  selectedBoqIds: number[] = [];
  employeeList: any[] = []; // Employee list from API
  selectAll: boolean = false;
  paginatedActivities: any[] = [];
  activities: any[] = [];
  pageSize: number = 10; // Default page size
  currentPage: number = 1; // Default current page
  pageSizes: number[] = [10, 25, 50, 75, 100]; // Available page sizes
  searchQuery: any;
  totalActivities: any;
  activityHeaders: string[] = ['Act ID', 'Act Description',  'Activity Type','Discipline', 'BOQ No', 'Mat Available', 'Mat Count', 'Planned Start date', 'Planned Finish date', 'WBS Name', 'Assigned(Y/N)', 'Assigned To', 'Assigned Date'];
  activityHeadersUnAssign: string[] = ['Act ID', 'Act Description',  'Activity Type','Discipline', 'BOQ No', 'Mat Available', 'Mat Count', 'Planned Start date', 'Planned Finish date', 'WBS Name', 'Assigned(Y/N)'];
  filters: { [key: string]: string } = {};
  isFiltering: boolean = false;
  displayFilter: boolean = false;
  sortColumn: string = 'Act ID';
  sortDirection: 'asc' | 'desc' = 'asc';
  isAnySelected: boolean = false;
  count: any;
  expandedRows: { [key: string]: boolean } = {};
  //  activeTab:any;
  activeTab: string = '';
  selectedType: any;
  constructor(private dprService: DprService,
    private toastr: ToastrService, private apiService: ApiService,
    private commonService: CommonService, private datePipe: DatePipe,
    private location: Location, private route: ActivatedRoute) { }

  @ViewChild('dropdown') dropdown!: ElementRef; // Reference to the dropdown element

  @HostListener('window:scroll', [])
  onScroll() {
    this.showDropdown = false; // Close the dropdown on scroll
  }

  ngOnInit() {
    this.getEmployeeList();
    this.getBoqList();
    // this.getAllActivites(1);
    this.route.queryParams.subscribe(params => {
      this.activeTab = params['tab'] || 'unassign';
      this.selectTab(this.activeTab);
    });
    // this.selectTab('unassign');
  }

  dropdownSettings = {
    singleSelection: false,
    idField: 'boqId',
    textField: 'boqName',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 5,
    allowSearchFilter: true // Enable search in the dropdown
  };


  // Fetch employee list
  // getEmployeeList(): void {
  //   const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
  //   const params = { PersonNumberTdc };
  //   this.dprService.getSiteEngineerApi(params, Apiendpoint.getEngineerEmpId).subscribe({
  //     next: (data: any) => {
  //       this.empList = data.body.details;
  //       console.log('emsplds',this.empList)
  //     }
  //   });
  // }

  getEmployeeList(): void {
    const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
    // const params = { PersonNumberTdc };
    const roleId = '5';
    const cmId = sessionStorage.getItem('personNumberTdc');
    const projectNo = sessionStorage.getItem('projectNumber');
    const params = { roleId };
    this.dprService.getbyRoleIDbyCm(cmId, projectNo, Apiendpoint.ReportsSiteEngineerDropdown).subscribe({
      next: (data: any) => {
        this.empList = data.body.details;
        this.filteredEmpList = [...this.empList];  // Make sure filteredEmpList is initialized
      },
      error: (err) => {
      }
    });
  }
  toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }

  sortData(column: string) {
    if (this.isFiltering) return;

    // Mapping column headers to actual property names in the data
    const columnMapping: { [key: string]: string } = {
      'Act ID': 'activityId',
      'Act Description': 'activityName',
      'Activity Type': 'activityType',
      'Discipline': 'division',
      'BOQ No': 'boqNo',
      'Mat Available': 'materialAvailable',
      'Mat Count': 'materialAvailableCount',
      'Planned Strat date': 'actualPlanStartOriginal',
      'Planned Finish date': 'actualPlanFinishOriginal',
      'WBS Name': 'wbsName',
      'Assigned(Y/N)': 'isAssigned',
      'Assigned To': 'assignedTo',
      'Assigned Date': 'assignedDate'
    };

    // Get the actual property name
    const columnKey = columnMapping[column];

    if (!columnKey) return; // Skip sorting if no mapping found

    if (this.sortColumn === column) {
      // Toggle sorting direction if the same column is clicked
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Set new column and default to ascending order
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    // Sort only paginated data
    this.paginatedActivities.sort((a: any, b: any) => {
      let valueA = a[columnKey];
      let valueB = b[columnKey];

      // Convert to lowercase if the values are strings (for case-insensitive sorting)
      if (typeof valueA === 'string') valueA = valueA.toLowerCase();
      if (typeof valueB === 'string') valueB = valueB.toLowerCase();

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  updateSubmitButtonState() {
    this.isAnySelected = this.paginatedActivities.some(employee => employee.selected);
  }
  onTypeChange(): void {
    this.getAllActivites(2)
  }

  // Fetch BOQ list
  getBoqList() {
    this.apiService.getApi({}, Apiendpoint.getallBOQ).subscribe({
      next: (res) => {
        this.boqList = res.body[0].details;
      },
      error: (error) => console.error('Error fetching BOQ List:', error)
    });
  }

  // Fetch activities list
  getAllActivites(statuscode: any) {
    const proNumber = sessionStorage.getItem('projectNumber');
    const cmId = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const type = this.selectedType !== undefined ? this.selectedType : '';
    this.dprService.getActSAType(role == 'Construction Manager' ? cmId : '', statuscode, proNumber, type, Apiendpoint.GetBOQActivityList)
      .subscribe((res: any) => {
        debugger;
        if (res?.status === 201) {

          console.log('Response:', res);
          this.toastr.error(res.statusText || 'Request failed.');
          return;
        }
        const body = res?.body ?? res;
        this.totalActivities = body?.details || [];
        this.activities = [...this.totalActivities];
        this.count = body?.count;
        this.paginateActivities();
      });
  }

  // getAllDprList(statusCode: number) {
  //   this.isLoading = true;
  //   this.dprService.getAllDprActivityList(statusCode, Apiendpoint.getAssignedActivityList).subscribe(response => {
  //     this.isLoading = false;
  //     this.foreCastData = response.body.details[0]?.boqActivityListLineDto_Response || [];
  //     this.paginateData();
  //   });
  // }

  // Filter employees by name
  // filterEmpDetails(event: any): void {
  //   const searchTerm = event.target?.value?.toLowerCase();
  //   if (searchTerm) {
  //     this.filteredEmpList = this.empList.filter((emp: any) =>
  //       emp.engFullNameTdc.toLowerCase().includes(searchTerm)
  //     );
  //   } else {
  //     this.filteredEmpList = [...this.empList];
  //   }

  //   console.log('Filtered Employee List:', this.filteredEmpList);
  //   this.showDropdown = this.filteredEmpList.length > 0;
  // }

  // Calculate the total pages
  totalPages(): number {
    return Math.ceil(this.activities.length / this.pageSize);
  }

  // Set the current page
  setPage(page: number) {
    this.currentPage = page;
    this.paginateActivities();
  }

  // Go to the previous page
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginateActivities();
    }
  }

  // Go to the next page
  nextPage() {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.paginateActivities();
    }
  }

  // Update the page size
  updatePageSize(size: number) {
    this.pageSize = size;
    this.paginateActivities();
  }


  counts: any;
  // Paginate activities
  paginateActivities() {
    const pageSize = Number(this.pageSize);
    const startIndex = (this.currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    this.paginatedActivities = this.activities.slice(startIndex, endIndex);
    this.counts = this.activities.length;
  }

  // Handle employee selection
  selectEmp(emp: any): void {
    this.employeeId = emp; // Assuming emp has an empId field
    this.employeeName = emp; // Assuming emp has an empName field
    this.showDropdown = false; // Hide dropdown after selection
  }



  // Select or unselect all activities
  toggleSelectAll(): void {
    this.activities.forEach((employee) => {
      employee.selected = this.selectAll;

    });
    this.updateSubmitButtonState();
  }

  // Check if all activities are selected
  checkSelectAll(): void {
    //debugger;
    this.selectAll = this.activities.every((employee) => employee.selected);

    this.updateSubmitButtonState();
  }

  // Assign and Unassign Button Disabling
  isButtonDisabled(): boolean {
    return !this.employeeId && !this.isAssignTabActive || !this.activities.some(employee => employee.selected);
  }

  // Submit selected activities
  submitSelected(): void {
    const selectedEmployees = this.activities.filter((employee) => employee.selected);
    const updatedEmployees = selectedEmployees.map(({ selected, ...rest }) => rest);
    if (this.activeTab == 'unassign') {
      const requestBody = {
        // department: this.dprForm.get('department')?.value,
        siteEngineerEmpId: this.employeeId,
        activities: updatedEmployees,
        isDelete: false,
      };
      this.dprService.postAssignBOQActivities(requestBody, Apiendpoint.postAssignBOQActivities, true).subscribe({
        next: (response: any) => {
          debugger;
          if (response?.status === 201) {
            console.log('Response:', response);
            this.toastr.error(response.statusText || 'Request failed.');
            return;
          }
          this.toastr.success(`Activity Assigned`, 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
          this.employeeName = '';
          this.getAllActivites(2);
        },
        error: (error) => {
          this.toastr.error(error.message || 'Submission failed.');
        }
      });
    } else {
      const requestBody = {
        // department: this.dprForm.get('department')?.value,
        isDelete: true,
        siteEngineerEmpId: '122',
        activities: updatedEmployees,
      };
      this.dprService.postAssignBOQActivities(requestBody, Apiendpoint.postAssignBOQActivities, true).subscribe({
        next: (response: any) => {
          if (response?.status === 201) {
            console.log('Response:', response);
            this.toastr.error(response.body.statusText || 'Request failed.');
            return;
          }
          this.toastr.success(`Activity Unassigned`, 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
          this.employeeName = '';
          this.getAllActivites(1);
        },
        error: (error) => {
          this.toastr.error(error.message || 'Submission failed.');
        }
      });

    }



  }

  filterActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.currentPage = 1;
      console.log('trigged')
      this.activities = this.totalActivities.filter((activity: any) =>
        // (activity.activityId?.toLowerCase() || '').includes(searchTerm) ||
        // (activity.activityName?.toLowerCase() || '').includes(searchTerm) ||
        // (activity.boqNo?.toLowerCase() || '').includes(searchTerm) ||
        // (activity.materialAvailable?.toLowerCase()).includes(searchTerm) ||
        // (activity.materialAvailableCount?.toLowerCase()).includes(searchTerm) ||

        // (activity.actualPlanStartOriginal?.toLowerCase() || '').includes(searchTerm) ||
        // (activity.actualPlanFinishOriginal?.toLowerCase() || '').includes(searchTerm) ||
        // (activity.wbsName?.toLowerCase() || '').includes(searchTerm) ||
        // (activity.assignedTo?.toLowerCase() || '').includes(searchTerm) ||
        // (activity.assignedDate?.toLowerCase() || '').includes(searchTerm)
        this.toLowerCaseSafe(activity?.activityId).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.activityName).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.division).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.boqNo).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.materialAvailable).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.materialAvailableCount).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.actualPlanStartOriginal).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.actualPlanFinishOriginal).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.wbsName).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.assignedTo).includes(searchTerm) ||
        this.toLowerCaseSafe(activity?.assignedDate).includes(searchTerm)
      );
      console.log(this.activities)
    } else {
      this.activities = [...this.totalActivities]; // Reset to the full list
    }

    this.paginateActivities();
  }

  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? ''
      );
    }
    return String(value).toLowerCase();
  }

  // Function to toggle the active tab
  selectTab(tab: string): void {
    this.selectedType = '';
    this.activeTab = tab;
    this.isAssignTabActive = tab === 'assign';
    if (tab == 'assign') {
      this.getAllActivites(1);
    } else {
      this.getAllActivites(2);
    }
    // Optionally reset pagination or other state if necessary
    // this.paginateActivities();
  }
  goBack() {
    this.location.back();
  }

  applyFilter() {
    this.currentPage = 1;
    const headers = this.isAssignTabActive ? this.activityHeaders : this.activityHeadersUnAssign;
    this.activities = this.totalActivities.filter((activity: any) => {
      return headers.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(activity, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });
    this.paginateActivities();

  }
  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Act ID': return row.activityId;
      case 'Act Description': return row.activityName;
      case 'Activity Type':return row.activityType;
      case 'Discipline': return row.division;
      case 'BOQ No': return row.boqNo;
      case 'Mat Available': return row.materialAvailable ? 'Y' : 'N';
      case 'Mat Count': return row.materialAvailableCount;
      case 'Planned Start date': return this.datePipe.transform(row.actualPlanStartOriginal, 'd MMM y') || '';
      case 'Planned Finish date': return this.datePipe.transform(row.actualPlanFinishOriginal, 'd MMM y') || '';
      case 'WBS Name': return row.wbsName;
      case 'Assigned(Y/N)': return row.isAssigned ? 'Y' : 'N';
      case 'Assigned To': return row.assignedTo;
      case 'Assigned Date': return this.datePipe.transform(row.assignedDate, 'd MMM y');
      default: return '';
    }
  }
  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }
}
