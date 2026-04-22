import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { DprService } from '../services/dpr.service';
import { ApiService } from '../services/api.service';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-cmrole-assignment',
  standalone: true,
  imports: [CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './cmrole-assignment.component.html',
  styleUrl: './cmrole-assignment.component.scss'
})
export class CmroleAssignmentComponent {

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
 activityHeaders: string[] =  ['Emp Id', 'Emp Name', 'Position', 'Department', 'Job', 'Category', 'Type', 'Reporting Manager'];
 sortColumn: string = 'BOQ NO';
 sortDirection: 'asc' | 'desc' = 'asc';
 count:any;
 projectNumber:any;
 activeTab:any;

  constructor(private dprService: DprService,
    private toastr: ToastrService, private apiService: ApiService, private commonService: CommonService) {}

  @ViewChild('dropdown') dropdown!: ElementRef; // Reference to the dropdown element

  @HostListener('window:scroll', [] )
  onScroll() {
    this.showDropdown = false; // Close the dropdown on scroll
  }

  ngOnInit() {
    // this.projectNumber=sessionStorage.getItem('projectNumber')
    this.getEmployeeList();
    this.selectTab('unassign');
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
    const roleId = '3';
    const params = { roleId };
    const poNo = sessionStorage.getItem('projectNumber');

    this.dprService.getbyRoleID(roleId,poNo, Apiendpoint.EmployeeGetEmployeesByRole).subscribe({
      next: (data: any) => {
        //console.log('Employee List:', data.body.details);  // Log the data
        this.empList = data.body.details;
        this.filteredEmpList = [...this.empList];  // Make sure filteredEmpList is initialized
      },
      error: (err) => {
        //console.error('Error fetching employee list:', err);
      }
    });
  }


  sortData(column: string) {
    // Mapping column headers to actual property names in the data
    const columnMapping: { [key: string]: string } = {
      'Act ID': 'uuuP6ActivityId',
      'Act Description': 'uuuP6ActivityName',
      'BOQ No': 'boqNo',
      'Planned Strat date': 'plannedStartDate',
      'Planned Finish date': 'plannedFinishDate',
      'WBS Name': 'wbsName'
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
  getAsset() {
    // const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
    // const params = {
    //   PersonNumberTdc // Convert to number
    // };
    let param = {}; // Default empty object
    const user =sessionStorage.getItem('personNumberTdc');
    const projectId = sessionStorage.getItem('projectNumber') ? sessionStorage.getItem('projectNumber') : 0;
    const statusCode = 2;
    //console.log('user',user);
       param = { userId:user ,status:statusCode,projectId:projectId}; 
      this.dprService.getSuperAdminEmp(statusCode,Apiendpoint.EmployeeGetEmployeesForSA,projectId).subscribe((res)=>{
        //console.log('empde',res);
        this.totalActivities = res.body?.details || []
        this.activities = [...this.totalActivities];
        this.count = res.body.count;
        this.paginateActivities();
        //console.log('empde empp',this.activities);
      })
      // const statusCode = this.currentTab == 'assigned' ? '1' :'0';
      // const proNum = this.selectedProjectId ? this.selectedProjectId : 0;
      // // const endpoint = this.roleName == 'Super Admin'? Apiendpoint.getAllEmployees:Apiendpoint.EmployeeGetAssignedEmployees;
      // this.dprService.getSuperAdminEmp(statusCode, Apiendpoint.EmployeeGetEmployeesForSA,proNum).subscribe((res) => {
      //   //console.log('status', res);
      //   this.assignedEmployees = res.body.details.map((emp: any) => ({
      //     ...emp,
      //     selected: false  // Initially, set all as not selected
      //   }));
      // })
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

  // Paginate activities
  paginateActivities() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    //console.log(';acsces',this.activities)
    this.paginatedActivities = this.activities.slice(startIndex, endIndex);
    // this.count = this.paginatedActivities.length;
  }

  // // Handle employee selection
  // selectEmp(emp: any): void {
  //   this.employeeId = emp.empId; // Assuming emp has an empId field
  //   this.employeeName = emp.empName; // Assuming emp has an empName field
  //   this.showDropdown = false; // Hide dropdown after selection
  // }
  selectEmp(id: any): void {
    //console.log('seled',event);
    //console.log(this.empList)
     const pNum = this.empList.filter((num: { personNumberTdc: any; })=>num.personNumberTdc == id);
     //console.log('pNum',pNum);
     this.projectNumber = pNum[0].projectNumber;
     //console.log('dhwbd',this.projectNumber)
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

  if(this.activeTab == 'unassign'){
    const updatedEmployees = selectedEmployees.map(({ personNumberTdc }) => ({
      employeeId: personNumberTdc,

  }));
    const requestBody = {
      // department: this.dprForm.get('department')?.value,
      projectNumber:this.projectNumber,
      reporterId: this.employeeId,
      isDelete: false,
      employees: updatedEmployees,
    };
    const user = sessionStorage.getItem('personNumberTdc');
    this.dprService.postAssignEmployess(requestBody, Apiendpoint.AssignEmployees,user).subscribe({
      next: (response) => {
      //console.log('response fron',response)
      this.toastr.success(`Employee Assigned`, 'Success', {
        timeOut: 2000,
        extendedTimeOut: 1000,
      });
      this.employeeName ='';
      this.selectTab('unassign');
      // this.getAllActivites(3);
      },
      error: (error) => {
        this.toastr.error(error.message || 'Submission failed.');
      }
    });
  }else{
    const updatedEmployees = selectedEmployees.map(({ personNumberTdc,assignToId }) => ({
      employeeId: personNumberTdc,

  }));
    const requestBody = {
      // department: this.dprForm.get('department')?.value,
      projectNumber:this.projectNumber,
      isDelete: true,
      reporterId:'',
      employees: updatedEmployees,
    };
    const user = sessionStorage.getItem('personNumberTdc');
    this.dprService.postAssignEmployess(requestBody, Apiendpoint.AssignEmployees,user).subscribe({
      next: (response) => {
      //console.log('response fron',response)
      this.toastr.success(`Employee Unassigned`, 'Success', {
        timeOut: 2000,
        extendedTimeOut: 1000,
      });
      this.employeeName ='';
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
    //debugger;
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.activities = this.totalActivities.filter((activity: { personNumberTdc?: string; name?: string; id?: any; departmentManpower?: string ;positionEmd:any;}) => {
        return (
          activity.personNumberTdc?.toLowerCase().includes(searchTerm) ||
          activity.name?.toLowerCase().includes(searchTerm) ||
          activity.departmentManpower?.toLowerCase().includes(searchTerm) || activity.positionEmd?.toLowerCase().includes(searchTerm) ||
          (typeof activity.id === 'string' ? activity.id.includes(searchTerm) : String(activity.id).includes(searchTerm))
        );
      });
      //console.log('thissxs',this.activities)
    } else {
      this.activities = [...this.totalActivities]; // Reset to the full list
      //console.log('thissxs',this.activities)
    }

    this.paginateActivities();
  }


  // Function to toggle the active tab
  selectTab(tab: string): void {
     this.activeTab = tab;
    this.isAssignTabActive = tab === 'assign';
     if(tab == 'unassign'){
      let param = {}; // Default empty object
      const user =sessionStorage.getItem('personNumberTdc');
      // const projectId = sessionStorage.getItem('projectId') ? sessionStorage.getItem('projectId') : 0;
      // const statusCode = 2;
      const projectId = sessionStorage.getItem('projectNumber') ? sessionStorage.getItem('projectNumber') : 0;
    const statusCode = 2;
      //console.log('user',user);
         param = { userId:user ,status:statusCode,projectId:projectId}; // Assign param only if projectId is not empty

         this.dprService.getSuperAdminEmp(statusCode, Apiendpoint.EmployeeGetEmployeesForSA,projectId).subscribe(res => {
          //  this.totalActivities = res.body?.details || []
           this.totalActivities = res.body?.details || []
          this.activities = [...this.totalActivities];

           //console.log('total',this.totalActivities);
           this.count = res.body.count;
           this.paginateActivities();
         });
     }else{
      let param = {}; // Default empty object
      const user =sessionStorage.getItem('personNumberTdc');
      // const projectId = sessionStorage.getItem('projectId');
      // const statusCode = 1;
      const projectId = sessionStorage.getItem('projectNumber') ? sessionStorage.getItem('projectNumber') : 0;
    const statusCode = 1;
      //console.log('user',user);
        //  param = { ProjectId:projectId ,UserId:user,statusCode}; // Assign param only if projectId is not empty
        param = { userId:user ,status:statusCode,projectId:projectId};

         this.dprService.getSuperAdminEmp(statusCode, Apiendpoint.EmployeeGetEmployeesForSA,projectId).subscribe(res => {
          //  this.totalActivities = res.body?.details || []
           this.totalActivities = res.body?.details || []
           this.activities = [...this.totalActivities];
           //console.log('total',this.totalActivities);
           this.count = res.body.count;
           this.paginateActivities();

         });
     }

    // Optionally reset pagination or other state if necessary
  }

}
