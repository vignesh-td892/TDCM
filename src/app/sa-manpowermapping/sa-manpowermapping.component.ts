import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DprService } from '../services/dpr.service';
import { SharedService } from '../services/shared.service';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-sa-manpowermapping',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,NgxSpinnerModule],
  templateUrl: './sa-manpowermapping.component.html',
  styleUrls: ['./sa-manpowermapping.component.scss']
})
export class SaManpowermappingComponent {
  assignHeader: string[] = ['Emp Id', 'Emp Name', 'Contract Position', 'Actual Position', 'Department', 'Job', 'Category', 'Type', 'Reporting Manager'];
  unassignHeader: string[] = ['Emp Id', 'Emp Name', 'Contract Position', 'Actual Position', 'Department', 'Job', 'Category', 'Type'];
 filteredCategory:any[] = ['direct','in-direct']
  assetDetails: any[] = [];
   Category:any;
  displayedAssets: any[] = [];
  assignedEmployees: any[] = [];
  unassignedEmployees: any[] = [];
  count: number = 0;
  currentTab: string = 'unassigned';
  assignmentType:any;
  showCheckbox:boolean =false;

  currentPageAssigned: number = 1;
  currentPageUnassigned: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];
  sortColumn: string = 'Emp Id';
  sortOrder: 'asc' | 'desc' = 'asc';

  selectedProjectId: any;
  searchQuery: any;
  activeTab: string = 'unassign';
  projects: any[] = [];
  roleName: string = 'Super Admin';

  selectAllAssigned: boolean = false;
  selectAllUnassigned: boolean = false;

  assignedCount: number = 0;
  unassignedCount: number = 0;
  employeeName: any;
  employeeId: any;
  filteredEmpList: any;

  filters: { [key: string]: string } = {};
  isFiltering: boolean = false;
  filteredAssignedEmployees: any[] = [];
  filteredUnassignedEmployees: any[] = [];
  selectedCategory:any;

  constructor(
    private assetService: CommonService,
    private dprService: DprService,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private commonservice:CommonService,
    private toastr: ToastrService,
    private spinner:NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.getProjects();
    this.getEmployees('unassign');
  }

  getProjects(): void {
    this.spinner.show();
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res: { body: { details: any[]; }; }) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
          this.spinner.hide();

      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('prrr', this.projects)
    })
  }
    selectEmp(emp: any): void {
      //console.log('empp',emp)
      this.employeeId = emp; // Assuming emp has an empId field
      this.employeeName = emp; // Assuming emp has an empName field
      // this.showDropdown = false; // Hide dropdown after selection
      const status = this.activeTab == 'assign' ? '1' :'2';
      if(this.activeTab == 'assign'){
      }
      this.getEmployees(this.activeTab)
    }
     selectCategory(){
    this.selectedCategory = this.Category;
    this.getEmployees(this.activeTab);
  }
    cm(id:any){
    const params = {projectId:id}
    this.commonservice.getAllSiteEngineers(params,Apiendpoint.ReportsConstructionManagerDropdown).subscribe(res=>{
      this.filteredEmpList = res.body.details;
      //console.log('dd',this.filteredEmpList);

    })
  }
  getEmployees(status: string): void {
    //debugger;
    const user = sessionStorage.getItem('loggedInUser');
    const statusCode = status === 'assign' ? '1' : '2';
    const projectId = this.selectedProjectId ? this.selectedProjectId : 0;
    const assignmentType = this.assignmentType?this.assignmentType:'';
    const cm = this.employeeId ? this.employeeId :'';
    const category = this.selectedCategory == 'direct' ? 1: this.selectedCategory == 'in-direct' ? 2 :'';
    console.log('categorrrr',category)

    this.dprService.getSuperAdminEmp(statusCode, Apiendpoint.GetWorkforceandRoleAssignedEmployees, projectId,assignmentType,cm,category).subscribe((res) => {
      //console.log('resulst',res);
      //console.log('resilrmmm ',res.body,res.body.details)
      this.assignedCount = res.body.assignedEmployeesCount;
      this.unassignedCount = res.body.unassignedEmployeesCount;
      if (status === 'assign') {
        //console.log('assss')
        this.assignedEmployees = res.body.details.map((emp: any) => ({
          ...emp,
          selected: false
        }));
        //console.log('assigned',this.assignedEmployees);
        this.assignedCount = res.body.count;
        this.sharedService.setEmployees(this.assignedEmployees);
      } else if (status === 'unassign') {
        this.unassignedEmployees = res.body.details.map((emp: any) => ({
          ...emp,
          selected: false
        }));
        //console.log('unnnassss')
        this.unassignedCount = res.body.count;
        this.sharedService.setEmployees(this.unassignedEmployees);
      }
      this.updateDisplayedAssets();
    });
  }

  switchTab(tab: string): void {
    this.employeeName = 'undefined';
    this.employeeId = '';
    this.showCheckbox = false;
    this.assignmentType = 'undefined';
    this.activeTab = tab;
    this.getEmployees(tab);
  }

  // updateDisplayedAssets(): void {
  //   const startIndex = (this.activeTab === 'assign' ? this.currentPageAssigned - 1 : this.currentPageUnassigned - 1) * this.pageSize;
  //   const endIndex = startIndex + this.pageSize;
  //   if (this.activeTab === 'assign') {
  //     this.displayedAssets = this.assignedEmployees.slice(startIndex, endIndex);
  //     //console.log('display',this.displayedAssets);
  //   } else if (this.activeTab === 'unassign') {
  //     this.displayedAssets = this.unassignedEmployees.slice(startIndex, endIndex);
  //     //console.log('display',this.displayedAssets);
  //   }
  // }
  updateDisplayedAssets(isFiltered: boolean = false): void {
    const currentPage = this.activeTab === 'assign' ? this.currentPageAssigned : this.currentPageUnassigned;
    const employeeList = isFiltered
      ? (this.activeTab === 'assign' ? this.filteredAssignedEmployees : this.filteredUnassignedEmployees)
      : (this.activeTab === 'assign' ? this.assignedEmployees : this.unassignedEmployees);

    const startIndex = (currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.displayedAssets = employeeList.slice(startIndex, endIndex);
  }



  sortTable(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortOrder = 'asc';
    }
    this.displayedAssets.sort((a, b) => {
      let valA = a[column];
      let valB = b[column];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      return this.sortOrder === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPageAssigned = 1;
    this.currentPageUnassigned = 1;
    this.updateDisplayedAssets();
  }

  prevPage(): void {
    if (this.activeTab === 'assign' && this.currentPageAssigned > 1) {
      this.currentPageAssigned--;
      this.updateDisplayedAssets();
    } else if (this.activeTab === 'unassign' && this.currentPageUnassigned > 1) {
      this.currentPageUnassigned--;
      this.updateDisplayedAssets();
    }
  }
  onRoleChange(role:any){
    if(role == 'undefined'){
      this.showCheckbox = false;
    }else{
      this.showCheckbox = true;
    }
    // this.showCheckbox = true;
    this.assignmentType = role;
    this.getEmployees(this.activeTab);

  }
  nextPage(): void {
    if (this.activeTab === 'assign' && this.currentPageAssigned < this.totalPagesAssigned()) {
      this.currentPageAssigned++;
      this.updateDisplayedAssets();
    } else if (this.activeTab === 'unassign' && this.currentPageUnassigned < this.totalPagesUnassigned()) {
      this.currentPageUnassigned++;
      this.updateDisplayedAssets();
    }
  }

  setPage(page: number): void {
    if (this.activeTab === 'assign') {
      this.currentPageAssigned = page;
    } else if (this.activeTab === 'unassign') {
      this.currentPageUnassigned = page;
    }
    this.updateDisplayedAssets();
  }

  totalPagesAssigned(): number {
    return Math.ceil(this.assignedEmployees.length / this.pageSize) || 1;
  }

  totalPagesUnassigned(): number {
    return Math.ceil(this.unassignedEmployees.length / this.pageSize) || 1;
  }

  toggleSelectAll(tab: string): void {
    //debugger;
    //console.log('this.displayedAssets',this.displayedAssets)
    if (tab === 'assign') {
      this.displayedAssets.forEach((asset) => (asset.selected = this.selectAllAssigned));
    } else {
      this.displayedAssets.forEach((asset) => (asset.selected = this.selectAllUnassigned));
    }
    //console.log('this.displayedAssets dd',this.displayedAssets)
  }

  checkSelection(tab: string): void {
    //debugger;
    if (tab === 'assign') {
      this.selectAllAssigned = this.displayedAssets.every((asset) => asset.selected);
      //console.log('selec',this.selectAllAssigned)
    } else {
      this.selectAllUnassigned = this.displayedAssets.every((asset) => asset.selected);
      //console.log('selec',this.selectAllUnassigned)
    }
  }

  assignEmployees(): void {
    const selectedEmployees = this.displayedAssets.filter(emp => emp.selected);
    //console.log('selectedEmployees',selectedEmployees);
    const updatedEmployees = selectedEmployees.map(({ empid }) => ({
      employeeId: empid,

  }));
    if (selectedEmployees.length === 0) {
      alert('Please select at least one employee to unassign.');
      return;
    }else{
      
      const requestBody = {
        // department: this.dprForm.get('department')?.value,
        projectNumber:this.selectedProjectId?this.selectedProjectId:0,
        reporterId:this.employeeId ? this.employeeId :'',
        roleType: this.assignmentType ? this.assignmentType:'',
        isDelete: false,
        employees: updatedEmployees,
      };
      const user = sessionStorage.getItem('personNumberTdc');
      this.dprService.postAssignEmployess(requestBody, Apiendpoint.ProjectCreateManPowerDetailsByAssignment,user).subscribe({
        next: (response) => {
          this.selectAllAssigned = false;
          this.selectAllUnassigned = false;
        //console.log('response fron',response)
        this.toastr.success(`Employee Assigned`, 'Success', {
          timeOut: 2000,
          extendedTimeOut: 1000,
        });
        // this.employeeName ='';
        this.switchTab('unassign');
        // this.getAllActivites(3);
        },
        error: (error) => {
          this.toastr.error(error.message || 'Submission failed.');
        }
      });
    }

    //console.log('Unassigning Employees:', selectedEmployees);
    // Perform API call or logic to unassign employees
  }
 get isAnyEmployeeSelected(): boolean {
    return this.displayedAssets.some(emp => emp.selected);
  }
  unassignEmployees(): void {
    const selectedEmployees = this.displayedAssets.filter(emp => emp.selected);
    //console.log('selectedEmployees',selectedEmployees);
    const updatedEmployees = selectedEmployees.map(({ empid }) => ({
      employeeId: empid,

  }));

    if (selectedEmployees.length === 0) {
      alert('Please select at least one employee to unassign.');
      return;
    }else{

      const requestBody = {
        // department: this.dprForm.get('department')?.value,
        projectNumber:this.selectedProjectId?this.selectedProjectId:0,
        reporterId: this.employeeId?this.employeeId :'',
        roleType: this.assignmentType ? this.assignmentType:'',
        isDelete: true,
        employees: updatedEmployees,
      };
      const user = sessionStorage.getItem('personNumberTdc');
      this.dprService.postAssignEmployess(requestBody, Apiendpoint.ProjectCreateManPowerDetailsByAssignment,user).subscribe({
        next: (response) => {
          this.selectAllAssigned = false;
          this.selectAllUnassigned = false;
        //console.log('response fron',response)
        this.toastr.success(`Employee Unassigned`, 'Success', {
          timeOut: 2000,
          extendedTimeOut: 1000,
        });
        // this.employeeName ='';
        this.switchTab('assign');
        // this.getAllActivites(3);
        },
        error: (error) => {
          this.toastr.error(error.message || 'Submission failed.');
        }
      });
    }

  }

  onProjectChange(projectId: any): void {
    this.selectedProjectId = projectId;
     this.cm(projectId);
    this.getEmployees(this.activeTab);
  }

  filterActivities(): void {
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      this.displayedAssets = this.displayedAssets.filter((asset) =>
        (asset.employeeName?.toLowerCase() || '').includes(query) ||
        (asset.empid?.toLowerCase() || '').includes(query) ||
        (asset.contractPosition?.toLowerCase() || '').includes(query)
        (asset.Position?.toLowerCase() || '').includes(query) ||   
        (asset.department?.toLowerCase() || '').includes(query) ||
        (asset.category?.toLowerCase() || '').includes(query)
      );
    } else {
      this.updateDisplayedAssets();
    }
  }

  applyFilter() {
    const employeeList = this.activeTab === 'assign' ? this.assignedEmployees : this.unassignedEmployees;
    const headerList = this.activeTab === 'assign' ? this.assignHeader : this.unassignHeader;

    const filteredList = employeeList.filter((emp: any) => {
      return headerList.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(emp, header)?.toString().toLowerCase() || '';
        return activityValue.includes(filterValue);
      });
    });

    if (this.activeTab === 'assign') {
      this.filteredAssignedEmployees = filteredList;
    } else {
      this.filteredUnassignedEmployees = filteredList;
    }

    this.currentPageAssigned = 1;
    this.currentPageUnassigned = 1;
    this.updateDisplayedAssets(true);
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Emp Id': return row.empid;
      case 'Emp Name': return row.employeeName;
      case 'Contract Position': return row.contractPosition
      case 'Actual Position': return row.position;
      case 'Department': return row.department;
      case 'Job': return row.job;
      case 'Category': return row.category;
      case 'Type': return row.type;
      case 'Reporting Manager': return row.reportingManager;
      default: return '';
    }
  }


}

