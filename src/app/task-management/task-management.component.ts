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
@Component({
  selector: 'app-task-management',
  standalone: true,
  imports: [CommonModule, FormsModule, NgMultiSelectDropDownModule],
  templateUrl: './task-management.component.html',
  styleUrl: './task-management.component.scss'
})
export class TaskManagementComponent {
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
  activityHeaders: string[] = ['Act ID', 'Act Description', 'BOQ No', 'Planned Start date', 'Planned Finish date', 'WBS Name'];
  isAnySelected: boolean = false;
  count: any;
  activeTab: any;
  sortColumn: string = 'Act ID';
  sortDirection: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;
  filteredStatusData: any[] = [];
  filters: { [key: string]: string } = {};
  displayFilter: boolean = false;
  expandedRows: { [key: string]: boolean } = {};
  roleName:unknown;
  constructor(private dprService: DprService,private location: Location,
    private toastr: ToastrService, private apiService: ApiService, private commonService: CommonService, private datePipe: DatePipe) { }

  @ViewChild('dropdown') dropdown!: ElementRef; // Reference to the dropdown element

  @HostListener('window:scroll', [])
  onScroll() {
    this.showDropdown = false; // Close the dropdown on scroll
  }

  ngOnInit() {
    this.getEmployeeList();
    this.getBoqList();
    // this.getAllActivites(1);
    this.selectTab('unassign');
    this.roleName = sessionStorage.getItem('roleName');
  }
  goBack() {
    this.location.back();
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
    const params = { roleId };
    const poNo = sessionStorage.getItem('projectNumber');
    this.dprService.getbyRoleID(roleId, poNo, Apiendpoint.EmployeeGetEmployeesByRole).subscribe({
      next: (data: any) => {
        console.log('Employee List:', data.body.details);  // Log the data
        this.empList = data.body.details;
        this.filteredEmpList = [...this.empList];  // Make sure filteredEmpList is initialized
        console.log('filteredd', this.filteredEmpList)
      },
      error: (err) => {
        console.error('Error fetching employee list:', err);
      }
    });
  }

  updateSubmitButtonState() {
    // this.isAnySelected = this.paginatedActivities.some(employee => employee.selected);
    this.isAnySelected = this.paginatedActivities.some(employee => employee.selected) && !!this.employeeId;

  }

  // Fetch BOQ list
  getBoqList() {
    this.apiService.getApi({}, Apiendpoint.getallBOQ).subscribe({
      next: (res) => {
        this.boqList = res.body[0].details;
      },
      error: (error) => {

      }
    });
  }

  // Fetch activities list
  getAllActivites(statuscode: any) {
    const proNumber = sessionStorage.getItem('projectNumber');
    const role = sessionStorage.getItem('roleName');
    const cmId = sessionStorage.getItem('personNumberTdc');
    this.dprService.getActSA(role == 'Construction Manager' ? cmId : '', statuscode, proNumber, Apiendpoint.GetBOQActivityList).subscribe((res) => {
      this.totalActivities = res.body.details;
      this.activities = [...this.totalActivities]
      this.count = res.body.count;
      this.filteredStatusData = [...this.activities];
      this.activityHeaders.forEach(header => {
        this.filters[header] = '';
      });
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
    console.log(';acsces', this.activities)
    this.paginatedActivities = this.activities.slice(startIndex, endIndex);
    this.counts = this.activities.length;
  }

  // Handle employee selection
  selectEmp(emp: any): void {
    console.log('empp', emp)
    this.employeeId = emp; // Assuming emp has an empId field
    this.employeeName = emp; // Assuming emp has an empName field
    this.showDropdown = false; // Hide dropdown after selection
    this.updateSubmitButtonState()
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

  // Submit selected activities
  submitSelected(): void {
    const selectedEmployees = this.activities.filter((employee) => employee.selected);
    console.log('selesctedemploye', selectedEmployees, this.employeeName);
    const updatedEmployees = selectedEmployees.map(({ selected, ...rest }) => rest);
    console.log('activaeupafdyef', updatedEmployees)
    if (this.activeTab == 'unassign') {
      const requestBody = {
        // department: this.dprForm.get('department')?.value,
        siteEngineerEmpId: this.employeeId,
        activities: updatedEmployees,
        isDelete: false,
      };
      console.log('request body', requestBody)
      this.dprService.postAssignBOQActivities(requestBody, Apiendpoint.postAssignBOQActivities).subscribe({
        next: (response) => {
          console.log('response fron', response)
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
      console.log('request body', requestBody)
      this.dprService.postAssignBOQActivities(requestBody, Apiendpoint.postAssignBOQActivities).subscribe({
        next: (response) => {
          console.log('response fron', response)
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
      this.activities = this.totalActivities.filter((activity: any) =>
        activity.activityId?.toLowerCase().includes(searchTerm) ||
        activity.activityName?.toLowerCase().includes(searchTerm) ||
        activity.boqNo?.toLowerCase().includes(searchTerm) ||
        this.datePipe.transform(activity.actualPlanStartOriginal, 'dd MMM yyyy')?.toString().toLowerCase().includes(searchTerm) ||
        activity.actualPlanFinishOriginal?.toString().toLowerCase().includes(searchTerm) ||
        activity.wbsName?.toLowerCase().includes(searchTerm)
      );
    } else {
      this.activities = [...this.totalActivities]; // Reset to full list
    }

    this.paginateActivities();

  }

  // Function to toggle the active tab
  selectTab(tab: string): void {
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

  // Handle sorting
  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortPaginatedData();
  }

  // Apply sorting to paginated activities
  sortPaginatedData(): void {
    this.paginatedActivities.sort((a: any, b: any) => {
      let valueA = a[this.mapColumnKey(this.sortColumn)] ?? '';
      let valueB = b[this.mapColumnKey(this.sortColumn)] ?? '';

      if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }

      if (!isNaN(valueA) && !isNaN(valueB)) {
        valueA = Number(valueA);
        valueB = Number(valueB);
      }

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Map column headers to keys
  mapColumnKey(column: string): string {
    const columnMap: { [key: string]: string } = {
      'Act ID': 'activityId',
      'Act Description': 'activityName',
      'BOQ No': 'boqNo',
      'Planned Start date': 'actualPlanStartOriginal',
      'Planned Finish date': 'actualPlanFinishOriginal',
      'WBS Name': 'wbsName'
    };
    return columnMap[column] || column;
  }
  applyFilter() {
    this.paginatedActivities = this.totalActivities.filter((act: any) => {
      return this.activityHeaders.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(act, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });

    // this.cdr.detectChanges();
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Act ID': return row.activityId;
      case 'Act Description': return row.activityName;
      case 'BOQ No': return row.boqNo;
      case 'Planned Start date': return row.actualPlanStartOriginal ? this.datePipe.transform(row.actualPlanStartOriginal, 'd MMM yyyy') : '';
      case 'Planned Finish date': return row.actualPlanFinishOriginal ? this.datePipe.transform(row.actualPlanFinishOriginal, 'd MMM yyyy') : '';
      case 'WBS Name': return row.wbsName;
    }
  }
  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }
  toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }
}
