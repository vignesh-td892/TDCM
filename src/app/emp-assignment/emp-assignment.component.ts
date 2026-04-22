import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { DprService } from '../services/dpr.service';
import { ApiService } from '../services/api.service';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule, DatePipe, Location } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-emp-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './emp-assignment.component.html',
  styleUrl: './emp-assignment.component.scss'
})
export class EmpAssignmentComponent {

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
  activityHeaders: string[] = ['Emp Id', 'Emp Name', 'Position', 'Department', 'Job', 'Category', 'Type', 'Reporting Manager', 'Assigned Date'];
  count: any;
  projectNumber: any;
  activeTab: string = '';
  sortColumn: string = 'Emp Id';
  sortDirection: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;
  displayFilter: boolean = false;
  filters: { [key: string]: string } = {};
  roleName:unknown;

  constructor(private dprService: DprService,
    private toastr: ToastrService, private apiService: ApiService, private commonService: CommonService, private route: ActivatedRoute, private datePipe: DatePipe,
    private location: Location) { }

  @ViewChild('dropdown') dropdown!: ElementRef; // Reference to the dropdown element

  @HostListener('window:scroll', [])
  onScroll() {
    this.showDropdown = false; // Close the dropdown on scroll
  }

  ngOnInit() {
    this.projectNumber = sessionStorage.getItem('projectNumber')
    this.roleName = sessionStorage.getItem('roleName');
    this.getEmployeeList();
    // this.selectTab('unassign');
    this.route.queryParams.subscribe(params => {
      debugger;
      this.activeTab = params['tab'] || 'unassign';
      this.selectTab(this.activeTab);
    })
    // this.getAsset();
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
  //     }
  //   });
  // }

  getEmployeeList(): void {
    const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
    const params = { PersonNumberTdc };
    const poNo = sessionStorage.getItem('projectNumber');

    const roleId = '5';
    const cmId = sessionStorage.getItem('personNumberTdc');
    this.dprService.getbyRoleIDbyCm(cmId, poNo, Apiendpoint.ReportsSiteEngineerDropdown).subscribe({
      next: (data: any) => {
        //console.log('Employee List:', data.body.details);  // Log the data
        this.empList = data.body.details;
        this.filteredEmpList = [...this.empList];  // Make sure filteredEmpList is initialized
        //console.log('filteredd',this.filteredEmpList)
      },
      error: (err) => {
        //console.error('Error fetching employee list:', err);
      }
    });

    // this.dprService.getSiteEngineerApi(params, Apiendpoint.getEngineerEmpId).subscribe({
    //   next: (data: any) => {
    //     //console.log('Employee List:', data.body.details);  // Log the data
    //     this.empList = data.body.details;
    //     this.filteredEmpList = [...this.empList];  // Make sure filteredEmpList is initialized
    //   },
    //   error: (err) => {
    //     //console.error('Error fetching employee list:', err);
    //   }
    // });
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
      'Emp Id': 'personNumberTdc',
      'Emp Name': 'name',
      'Position': 'positionEmd',
      'Department': 'departmentManpower',
      'Job': 'job',
      'Category': 'category',
      'Type': 'type',
      'Reporting Manager': 'reportingManager',
      'Assigned Date': 'assignedAt'
    };
    return columnMap[column] || column;
  }

  getAsset() {
    const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
    const params = {
      PersonNumberTdc // Convert to number
    };
    this.commonService.getEmpCountworkforce(params, Apiendpoint.GetEmployeesBasedonProject).subscribe((res) => {
      //console.log('empde',res);
      this.totalActivities = res.body?.details || []
      this.activities = [...this.totalActivities];
      this.count = res.body.count;
      this.paginateActivities();
      //console.log('empde empp',this.activities);
    })
  }


  // Filter employees by name
  filterEmpDetails(event: any): void {
    const searchTerm = event.target?.value?.toLowerCase();
    if (searchTerm) {
      this.filteredEmpList = this.empList.filter((emp: any) =>
        emp.engFullNameTdc.toLowerCase().includes(searchTerm)
      );
    } else {
      this.filteredEmpList = [...this.empList];
    }

    //console.log('Filtered Employee List:', this.filteredEmpList);
    this.showDropdown = this.filteredEmpList.length > 0;
  }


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
    //console.log(';acsces',this.activities)
    this.paginatedActivities = this.activities.slice(startIndex, endIndex);
    this.counts = this.activities.length;
  }
  isButtonDisabled() {
    return !this.employeeId && !this.isAssignTabActive || !this.activities.some(employee => employee.selected);
  }
  // // Handle employee selection
  // selectEmp(emp: any): void {
  //   this.employeeId = emp.empId; // Assuming emp has an empId field
  //   this.employeeName = emp.empName; // Assuming emp has an empName field
  //   this.showDropdown = false; // Hide dropdown after selection
  // }
  selectEmp(id: any): void {
    //console.log('seled',event);
    // const selectedEmpId = event.target.value;  // Get selected empId
    // const selectedEmp = this.filteredEmpList.find((emp: { empId: any; }) => emp.empId === selectedEmpId); // Find the selected employee from the list
    // //console.log('selectedEmpId',selectedEmpId);
    this.employeeId = id;
    this.employeeName = id; // You can also bind the employeeName if needed
    //console.log('this',this.employeeId,this.employeeName)
  }


  // Select or unselect all activities
  toggleSelectAll(): void {
    this.activities.forEach((employee) => {
      employee.selected = this.selectAll;
    });
  }

  // Check if all activities are selected
  checkSelectAll(): void {
    this.selectAll = this.activities.every((employee) => employee.selected);
  }

  // Submit selected activities
  submitSelected(): void {

    const selectedEmployees = this.activities.filter((employee) => employee.selected);
    //console.log('seldwcefefe',selectedEmployees);
    // const updatedEmployees = selectedEmployees.map(({ selected, wbsName, ...rest }) => rest);

    if (this.activeTab == 'unassign') {
      const updatedEmployees = selectedEmployees.map(({ personNumberTdc }) => ({
        employeeId: personNumberTdc,

      }));
      const requestBody = {
        // department: this.dprForm.get('department')?.value,
        projectNumber: this.projectNumber,
        reporterId: this.employeeId,
        isDelete: false,
        roleType: '',
        employees: updatedEmployees,
      };
      const user = sessionStorage.getItem('personNumberTdc');
      this.dprService.postAssignEmployess(requestBody, Apiendpoint.AssignEmployees, user).subscribe({
        next: (response) => {
          //console.log('response fron',response)
          this.toastr.success(`Employee Assigned`, 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
          this.employeeName = '';
          this.selectTab('unassign');
          // this.getAllActivites(3);
        },
        error: (error) => {
          this.toastr.error(error.message || 'Submission failed.');
        }
      });
    } else {
      const updatedEmployees = selectedEmployees.map(({ personNumberTdc, assignToId }) => ({
        employeeId: personNumberTdc,

      }));
      const requestBody = {
        // department: this.dprForm.get('department')?.value,
        projectNumber: this.projectNumber,
        isDelete: true,
        reporterId: '',
        roleType: '',
        employees: updatedEmployees,
      };
      const user = sessionStorage.getItem('personNumberTdc');
      this.dprService.postAssignEmployess(requestBody, Apiendpoint.AssignEmployees, user).subscribe({
        next: (response) => {
          //console.log('response fron',response)
          this.toastr.success(`Employee Unassigned`, 'Success', {
            timeOut: 2000,
            extendedTimeOut: 1000,
          });
          this.employeeName = '';
          this.selectTab('assign');
        },
        error: (error) => {
          this.toastr.error(error.message || 'Submission failed.');
        }
      });

    }

    // //console.log('updata',updatedEmployees);



    // Submit selected data via API
  }
  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.activities = this.totalActivities.filter((activity: {
        personNumberTdc?: string; name?: string; departmentManpower?: string; positionEmd?: string; job?: string; category?: string; type?: string; reportingManager?: string; assignedAt?: string;
      }) => {
        return (
          activity.personNumberTdc?.toLowerCase().includes(searchTerm) ||
          activity.name?.toLowerCase().includes(searchTerm) ||
          activity.departmentManpower?.toLowerCase().includes(searchTerm) ||
          activity.positionEmd?.toLowerCase().includes(searchTerm) ||
          activity.job?.toLowerCase().includes(searchTerm) ||
          activity.category?.toLowerCase().includes(searchTerm) ||
          activity.type?.toLowerCase().includes(searchTerm) ||
          activity.reportingManager?.toLowerCase().includes(searchTerm) ||
         this.datePipe.transform( activity.assignedAt, 'd MMM y')?.toLowerCase().includes(searchTerm)
          // (activity.assignedAt && activity.assignedAt.toLowerCase().includes(searchTerm))
        );
      });
    } else {
      this.activities = [...this.totalActivities];
    }
    this.paginateActivities();
  }

  // Function to toggle the active tab
  selectTab(tab: string): void {
    //debugger;
    this.activeTab = tab;
    this.isAssignTabActive = tab === 'assign';

    // const statusCode = this.currentTab == 'assigned' ? '1' :'2';
    // this.dprService.getAllDprActivityList(statusCode,Apiendpoint.EmployeeGetAssignedEmployees).subscribe((res)=>{
    //   this.assignedEmployees =res.body.details.map((emp: any) => ({
    //     ...emp,
    //     selected: false  // Initially, set all as not selected
    //   }));
    // })
    if (tab == 'unassign') {
      let param = {}; // Default empty object
      // const user =sessionStorage.getItem('personNumberTdc');
      // const projectId = sessionStorage.getItem('projectNo');
      // const statusCode = 2;
      const statusCode = this.activeTab == 'assign' ? '1' : '2';
      const projectNum = sessionStorage.getItem('projectNumber');
      const cmId = sessionStorage.getItem('personNumberTdc');
      const role = sessionStorage.getItem('roleName');
      // //console.log('user',user);
      //    param = { ProjectId:projectId ,statusCode}; // Assign param only if projectId is not empty

      this.dprService.getAllunassignedEmpwithcm(role == 'Construction Manager' ? cmId : '', statusCode, projectNum, Apiendpoint.ProjectGetWorkforceAssignedEmployees).subscribe(res => {
        //  this.totalActivities = res.body?.details || []
        this.totalActivities = res.result.body?.details || []

        this.activities = [...this.totalActivities];

        //console.log('total',this.totalActivities);
        this.count = res.result.body.count;
        this.paginateActivities();
      });
    } else {
      let param = {}; // Default empty object
      // const user =sessionStorage.getItem('personNumberTdc');
      // const projectId = sessionStorage.getItem('projectId');
      // const statusCode = 1;
      // //console.log('user',user);
      //    param = { ProjectId:projectId ,UserId:user,statusCode}; // Assign param only if projectId is not empty
      const statusCode = this.activeTab == 'assign' ? '1' : '2';
      const projectNum = sessionStorage.getItem('projectNumber');
      const cmId = sessionStorage.getItem('personNumberTdc');
      const role = sessionStorage.getItem('roleName');

      this.dprService.getAllunassignedEmpwithcm(role == 'Construction Manager' ? cmId : '', statusCode, projectNum, Apiendpoint.ProjectGetWorkforceAssignedEmployees).subscribe(res => {
        //  this.totalActivities = res.body?.details || []
        this.totalActivities = res.result.body?.details || []
        this.activities = [...this.totalActivities];
        //console.log('total',this.totalActivities);
        this.count = res.result.body.count;
        this.paginateActivities();

      });
    }

    // Optionally reset pagination or other state if necessary
  }


  goBack() {
    this.location.back();
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  applyFilter() {
    this.activities = this.totalActivities.filter((act: any) => {
      return this.activityHeaders.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(act, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.paginateActivities();
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Emp Id': return row.personNumberTdc;
      case 'Emp Name': return row.name;
      case 'Position': return row.positionEmd;
      case 'Department': return row.departmentManpower;
      case 'Job': return row.job;
      case 'Category': return row.category;
      case 'Type': return row.type;
      case 'Reporting Manager': return row.reportingManager;
      case 'Assigned Date': return this.datePipe.transform(row.assignedAt, 'd MMM y');
      default: return '';
    }
  }


}
