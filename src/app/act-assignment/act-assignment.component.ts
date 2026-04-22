import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { DprService } from '../services/dpr.service';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { CommonService } from '../services/common.service';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { an } from '@fullcalendar/core/internal-common';

@Component({
  selector: 'app-act-assignment',
  standalone: true,
  imports: [CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './act-assignment.component.html',
  styleUrl: './act-assignment.component.scss'
})
export class ActAssignmentComponent {
   isAssignTabActive:boolean=true;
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
    pageSizes: number[] = [ 10, 25, 50 , 75, 100]; // Available page sizes
    searchQuery:any;
    totalActivities:any;
    activityHeaders: string[] = [ 'Act ID', 'Act Description','Act Type', 'BOQ No', 'Planned Start date', 'Planned Finish date', 'WBS Name','Assigned(Y/N)','Assigned To','Assigned Date'];
    filters: { [key: string]: string } = {};
    isFiltering: boolean = false;
    displayFilter: boolean = false;
    sortColumn: string = 'Act ID';
    sortDirection: 'asc' | 'desc' = 'asc';
    isAnySelected:boolean=false;
    count:any;
    selectedProject: any = 'undefined';
    projectNo:any;
    roleName:any;
    projects: any[] = [];
    expandedRows: { [key: string]: boolean } = {};
    //  activeTab:any;
    activeTab: string = 'assign';
    constructor(private dprService: DprService,
      private toastr: ToastrService, private apiService: ApiService,
       private commonService: CommonService,
      private location: Location , private route :ActivatedRoute) {}
  
    @ViewChild('dropdown') dropdown!: ElementRef; // Reference to the dropdown element
  
    @HostListener('window:scroll', [] )
    onScroll() {
      this.showDropdown = false; // Close the dropdown on scroll
    }
  
    ngOnInit() {
      this.roleName = sessionStorage.getItem('role');
      this.getBoqList();
      this.getAllProjects();
      // this.getAllActivites(1);
      this.route.queryParams.subscribe(params => {
        this.activeTab = 'unassign';
        this.selectTab(this.activeTab);
      });
      // this.selectTab('unassign');
    }
  //   getActivitesbasedonstatus(statuscode: any) {
  //   const proNo = sessionStorage.getItem('projectNumber');
  //   // if(this.statusDropdown == 'All'){
  //   //   this.statusDropdown = '';
  //   // }
  //   this.dprService.getAllunassignedEmpwithStatus(statuscode, this.projectNo,this.statusDropdown, Apiendpoint.GetBOQActivityList).subscribe((res) => {
  //     this.totalActivities = res.body.details;
  //     this.filteredActivities = this.totalActivities;
  //     this.paginateActivities();
  //   });
  // }

  
     
  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projects = res.body.details;
    });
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
    //       //console.log('emsplds',this.empList)
    //     }
    //   });
    // }'
    onProjectChange(selectedProject: any) {
    //debugger;
    this.projectNo = selectedProject;
    if(this.activeTab == 'assign'){
     this.getAllActivites(1);
    }else{
      this.getAllActivites(2);
    }
    // this.getActivitesbasedonstatus(0);
    this.cm(this.projectNo);
  }
  cm(id:any){
    const params = {projectId:id}
    this.commonService.getAllSiteEngineers(params,Apiendpoint.ReportsConstructionManagerDropdown).subscribe(res=>{
      this.filteredEmpList = res.body.details;
    })
  }
  
    // getEmployeeList(): void {
    //   const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
    //   // const params = { PersonNumberTdc };
    //   const roleId = '5';
    //   const projectNo = sessionStorage.getItem('projectNumber');
    //   const params = { roleId };
    //   this.dprService.getbyRoleID(roleId, projectNo,Apiendpoint.EmployeeGetEmployeesByRole).subscribe({
    //     next: (data: any) => {
    //       //console.log('Employee List:', data.body.details);  // Log the data
    //       this.empList = data.body.details;
    //       this.filteredEmpList = [...this.empList];  // Make sure filteredEmpList is initialized
    //       //console.log('filteredd',this.filteredEmpList)
    //     },
    //     error: (err) => {
    //       //console.error('Error fetching employee list:', err);
    //     }
    //   });
    // }
  
    sortData(column: string) {
      if (this.isFiltering) return;
  
      // Mapping column headers to actual property names in the data
      const columnMapping: { [key: string]: string } = {
        'Act ID': 'activityId',
        'Act Description': 'activityName',
        'Act Type':'activityType',
        'BOQ No': 'boqNo',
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
      //debugger;
      this.isAnySelected = this.paginatedActivities.some(employee => employee.selected);
    }
  
    // Fetch BOQ list
    getBoqList() {
      this.apiService.getApi({}, Apiendpoint.getallBOQ).subscribe({
        next: (res) => {
          this.boqList = res.body[0].details;
        },
        error: (error) =>{} //console.error('Error fetching BOQ List:', error)
      });
    }
    toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }
  
    // Fetch activities list
    getAllActivites(statuscode:any) {
      //debugger;
      const proNumber = this.projectNo;
      const cmId = this.employeeId && this.employeeId !== 'undefined' ? this.employeeId : '';
          this.dprService.getActSA(cmId,statuscode,proNumber, Apiendpoint.ProjectGetCMActivityAssignment).subscribe((res) => {
        this.totalActivities = res.result.body.details;
        this.activities = [...this.totalActivities]
        this.count = res.result.body.count;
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
  
    //   //console.log('Filtered Employee List:', this.filteredEmpList);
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
  
  
    counts:any;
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
      // this.showDropdown = false; // Hide dropdown after selection
      const status = this.activeTab == 'assign' ? '1' :'2';
      if(this.activeTab == 'assign'){
      this.getAllActivites(status);
      }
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
      return !this.employeeId && !this.isAssignTabActive || this.employeeName =='undefined' || !this.activities.some(employee => employee.selected);
    }
  
    // Submit selected activities
    submitSelected(): void {
      //debugger;
      const selectedEmployees = this.activities.filter((employee) => employee.selected);
      const updatedEmployees = selectedEmployees.map(({ selected, ...rest }) => rest);
      if(this.activeTab == 'unassign'){
        const requestBody = {
          // department: this.dprForm.get('department')?.value,
          constructionManagerId: this.employeeId,
          projectNumber:this.projectNo,
          activities: updatedEmployees,
          isDelete:false,
        };
        this.dprService.postAssignBOQActivities(requestBody, Apiendpoint.ProjectCreateCMActivityAssignment).subscribe({
          next: (response: any) => {
          this.toastr.success(`Activity Assigned`, 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
          this.employeeName ='';
          this.getAllActivites(2);
          },
          error: (error) => {
            this.toastr.error(error.message || 'Submission failed.');
          }
        });
      }else{
        const requestBody = {
          // department: this.dprForm.get('department')?.value,
          isDelete:true,
          projectNumber:this.projectNo,
          activities: updatedEmployees,
        };
        this.dprService.postAssignBOQActivities(requestBody, Apiendpoint.ProjectCreateCMActivityAssignment).subscribe({
          next: (response: any) => {
          this.toastr.success(`Activity Unassigned`, 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
          this.employeeName ='';
          this.getAllActivites(1);
          },
          error: (error: { message: any; }) => {
            this.toastr.error(error.message || 'Submission failed.');
          }
        });
  
      }
  
  
  
    }
  
    filterActivities(): void {
      //debugger;
      const searchTerm = this.searchQuery?.toLowerCase() || '';
      if (searchTerm) {
        this.activities = this.totalActivities.filter((activity: { activityId: string; description: string; 
          boqNo: any; actualPlanStartOriginal: any; actualPlanFinishOriginal: any; wbsName: string; assignedTo: string; assignedDate: any;
        }) =>
          (activity.activityId?.toLowerCase() || '').includes(searchTerm) ||
          (activity.description?.toLowerCase() || '').includes(searchTerm) ||
          (activity.boqNo?.toLowerCase() || '').includes(searchTerm) ||
          (activity.actualPlanStartOriginal?.toLowerCase() || '').includes(searchTerm) ||
          (activity.actualPlanFinishOriginal?.toLowerCase() || '').includes(searchTerm) ||
          (activity.wbsName?.toLowerCase() || '').includes(searchTerm) ||
          (activity.assignedTo?.toLowerCase() || '').includes(searchTerm) ||
          (activity.assignedDate?.toLowerCase() || '').includes(searchTerm)
        );
        
      } else {
        this.activities = [...this.totalActivities]; // Reset to the full list
      }
  
      this.paginateActivities();
    }
  
    // Function to toggle the active tab
    selectTab(tab: string): void {
      this.activeTab = tab;
      //debugger;
      this.isAssignTabActive = tab === 'assign';
      if(tab == 'assign'){
        this.getAllActivites(1);
      }else{
        this.getAllActivites(2);
      }
      // Optionally reset pagination or other state if necessary
      // this.paginateActivities();
    }
    goBack() {
      // this.location.back();
    }
  
    applyFilter() {
      this.activities = this.totalActivities.filter((activity: any) => {
  
        return this.activityHeaders.every(header => {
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
        case 'Act Description': return row.description;
        case 'BOQ No': return row.boqNo;
        case 'Planned Start date': return row.actualPlanStartOriginal;
        case 'Planned Finish date': return row.actualPlanFinishOriginal;
        case 'WBS Name': return row.wbsName;
        case 'Assigned(Y/N)': return row.isAssigned ? 'Y' :'N';
        case 'Assigned To': return row.assignedTo;
        case 'Assigned Date': return row.assignedDate;
        default: return '';
      }
    }
    toggleFilter(){
      this.displayFilter = !this.displayFilter;
    }
  

}
